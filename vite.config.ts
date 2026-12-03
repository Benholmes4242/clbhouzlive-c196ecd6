import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { visualizer } from 'rollup-plugin-visualizer';

// ONE id per build, shared by the __BUILD_ID__ define and the /build-id.json
// artefact. If these two ever diverge the staleness check misfires forever.
const BUILD_ID = Date.now().toString(36);

/**
 * Emits /build-id.json at a FIXED, UNHASHED path and serves it in dev.
 * Cache-Control: no-store is the whole mechanism — a cached build-id.json
 * inherits the exact staleness it exists to detect. See public/_headers for
 * the production header (this middleware covers dev/preview).
 */
function buildIdEndpoint(): Plugin {
  const body = JSON.stringify({ buildId: BUILD_ID }) + '\n';
  return {
    name: 'clbhouz-build-id-endpoint',
    configureServer(server) {
      server.middlewares.use('/build-id.json', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        res.end(body);
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use('/build-id.json', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        res.end(body);
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'build-id.json', source: body });
    },
  };
}

// https://vitejs.dev/config/
const VENDOR_CHUNKS: Record<string, string[]> = {
  'vendor-react': ['react', 'react-dom', 'scheduler', 'react-router', 'react-router-dom', '@remix-run/router'],
  'vendor-data': ['@tanstack/query-async-storage-persister', '@tanstack/query-core', '@tanstack/query-persist-client-core', '@tanstack/react-query', '@tanstack/react-query-persist-client', '@supabase/auth-js', '@supabase/functions-js', '@supabase/node-fetch', '@supabase/postgrest-js', '@supabase/realtime-js', '@supabase/storage-js', '@supabase/supabase-js'],
  'vendor-ui': ['framer-motion', 'motion-dom', 'motion-utils', '@radix-ui/primitive', '@radix-ui/react-alert-dialog', '@radix-ui/react-arrow', '@radix-ui/react-avatar', '@radix-ui/react-collection', '@radix-ui/react-compose-refs', '@radix-ui/react-context', '@radix-ui/react-dialog', '@radix-ui/react-direction', '@radix-ui/react-dismissable-layer', '@radix-ui/react-dropdown-menu', '@radix-ui/react-focus-guards', '@radix-ui/react-focus-scope', '@radix-ui/react-id', '@radix-ui/react-menu', '@radix-ui/react-popover', '@radix-ui/react-popper', '@radix-ui/react-portal', '@radix-ui/react-presence', '@radix-ui/react-primitive', '@radix-ui/react-roving-focus', '@radix-ui/react-slot', '@radix-ui/react-tabs', '@radix-ui/react-tooltip', '@radix-ui/react-use-callback-ref', '@radix-ui/react-use-controllable-state', '@radix-ui/react-use-effect-event', '@radix-ui/react-use-escape-keydown', '@radix-ui/react-use-layout-effect', '@radix-ui/react-use-size', '@radix-ui/react-visually-hidden', 'sonner', 'tailwind-merge', 'clsx', 'class-variance-authority', 'react-virtuoso', 'zustand', 'i18next', 'react-i18next'],
  'vendor-hls': ['hls.js'],
};
const VENDOR_CHUNK_OF: Record<string, string> = Object.fromEntries(
  Object.entries(VENDOR_CHUNKS).flatMap(([chunk, pkgs]) => pkgs.map((p) => [p, chunk])),
);

export default defineConfig(({ mode }) => ({
  define: {
    // Cache-buster for the persisted React Query store (see src/lib/queryPersister.ts).
    // Every build produces a fresh id — schema changes wipe the persisted cache cleanly.
    __BUILD_ID__: JSON.stringify(BUILD_ID),
    // Human-readable ISO stamp emitted at boot into consoleCapture, so every
    // copied LogHud capture identifies the build it was taken against.
    __BUILD_STAMP__: JSON.stringify(new Date().toISOString()),
  },

  base: '/',
  server: {
    host: true,
    port: 8080,
  },
  build: {
    // CRITICAL: Disable sourcemaps to prevent OOM with 6900+ modules
    sourcemap: false,
    target: 'esnext',
    minify: 'esbuild',
    // Reduce memory pressure during chunk rendering
    cssCodeSplit: true,
    reportCompressedSize: false,
    rollupOptions: {
      output: {
        format: 'es',
        // Brief 95 §1: stable libraries in long-cached vendor files. Only
        // packages that were already launch-critical at 1bfb991a are listed
        // (explicit names, no wildcards), so nothing lazy moves into launch.
        manualChunks(id: string) {
          const at = id.lastIndexOf('node_modules/');
          if (at < 0) return undefined;
          const seg = id.slice(at + 13).split('/');
          const pkg = seg[0].startsWith('@') ? `${seg[0]}/${seg[1]}` : seg[0];
          return VENDOR_CHUNK_OF[pkg];
        },
      },
    },
    chunkSizeWarningLimit: 500,
  },
  esbuild: {
    // Preserve function/class names through minification so the top-level
    // ErrorBoundary's componentStack shows real component names on device
    // (sourcemaps stay OFF — this is name preservation only, no OOM risk).
    keepNames: true,
    // Remove console.log in production (keep errors/warns)
    drop: mode === 'production' ? ['debugger'] : [],
    pure: mode === 'production' ? ['console.log', 'console.debug'] : [],
  },
  optimizeDeps: {
    include: ['@supabase/supabase-js', '@tanstack/react-query'],
  },
  worker: {
    format: 'es',
  },
  plugins: [
    react(),
    buildIdEndpoint(),
    mode === 'development' && componentTagger(),
    mode === 'production' && visualizer({ 
      filename: 'dist/stats.html', 
      template: 'treemap', 
      gzipSize: true, 
      brotliSize: true 
    }),
  ].filter(Boolean),
  resolve: {
    alias: [
      // Brief 96 §1: runtime-only exact alias; TypeScript still reads hls.js types.
      { find: /^hls\.js$/, replacement: path.resolve(__dirname, 'node_modules/hls.js/dist/hls.light.mjs') },
      { find: '@', replacement: path.resolve(__dirname, './src') },
    ],
  },
}));
