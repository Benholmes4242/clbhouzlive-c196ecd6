/**
 * Z-Index Layer Tokens
 * 
 * Centralized z-index management to prevent layering conflicts.
 * Use these tokens instead of inline z-index values.
 * 
 * @see Phase 1 Audit Report - Section 9: Z-Index Hierarchy
 */

export const Z = {
  // Base UI layers
  header: 1000,
  // Brief 135 Post or review picker: above the top chrome, below sheetBackdrop so
  // Review a golf course still opens over it. The nav rises to postPicker + 1.
  postPicker: 1410,
  nav: 999,
  // The floating bottom nav's real layer; deliberately below sheets, drawers, dialogs and croppers.
  bottomNav: 100,
  // Sticky content chrome: the inset scrim sits directly below its row.
  stickyTabs: 30,
  stickySafeArea: 29,
  
  // Toast notifications (highest priority)
  toast: 12000,
  
  // Search overlay
  searchOverlay: 10100,  // Above header/nav and the profile sheet
  
  // Modal & overlay layers (ordered by priority)
  hub: 12000,           // Hub modal shell
  sheetBackdrop: 12002, // Bottom sheet backdrop
  sheet: 12003,         // Bottom sheet surface
  stackedSheetBackdrop: 12004, // Comments dim above the scorecard
  stackedSheet: 12005,         // Comments opened from the scorecard
  echo: 11500,          // Echo floating orb + radial fan
  createGame: 11800,    // Create Game modal (above Hub)
  aiOverlay: 11100,     // AI Chat overlay (above Hub)
  
  // Echo page layers
  page: 9999,           // Echo page glass background
  pageHeader: 10000,    // Echo page header
  composer: 2,          // Composer footer
  
  // Dropdown layers
  dropdownScrim: 50,
  dropdownMenu: 60,

  // Mention suggestions panel — portals to <body>; must clear sheet (12003)
  // because composers live inside CommentsSheetV2 / etc.
  mentionsPanel: 12010,

  // LogHud floating button + panel — portals to <body>; must clear wizard
  // (z-[9999]), Composer overlays (10001), and mentionsPanel (12010) so the
  // LOG button remains tappable on-device while wizards are open.
  logHud: 13000,

  // Side drawers (TourSideMenu) — above header (1000) and Echo page layers,
  // below aiOverlay (11100). Scrim blocks the island's search button, so
  // sideMenu and searchOverlay (10100) cannot be open simultaneously.
  sideMenu: 11000,



  
  // Utility classes for inline styles
  asStyle: {
    header: { zIndex: 1000 },
    searchOverlay: { zIndex: 10100 },
    nav: { zIndex: 999 },
    stickyTabs: { zIndex: 30 },
    stickySafeArea: { zIndex: 29 },
    toast: { zIndex: 12000 },
    hub: { zIndex: 12000 },
    sheetBackdrop: { zIndex: 12002 },
    sheet: { zIndex: 12003 },
    stackedSheetBackdrop: { zIndex: 12004 },
    stackedSheet: { zIndex: 12005 },
    echo: { zIndex: 11500 },
    createGame: { zIndex: 11800 },
    aiOverlay: { zIndex: 11100 },
    page: { zIndex: 9999 },
    pageHeader: { zIndex: 10000 },
    composer: { zIndex: 2 },
    dropdownScrim: { zIndex: 50 },
    dropdownMenu: { zIndex: 60 },
    mentionsPanel: { zIndex: 12010 },
    logHud: { zIndex: 13000 },
    sideMenu: { zIndex: 11000 },
  }


} as const;

export type ZIndexLayer = keyof typeof Z;
