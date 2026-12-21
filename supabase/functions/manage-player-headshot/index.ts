import { serve } from "https://deno.land/std@0.220.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.58.0';

import { corsFor } from '../_shared/cors.ts';
import { refuseRetiredTour } from '../_shared/tourRetirement.ts';
import { objectPath, s3Encode, objectName } from './s3Encode.ts';
import { safeObjectName } from '../_shared/storageKey.ts';
import { membershipLive } from '../_shared/adminLive.ts';
import { checkImageBytes, ADMIN_IMAGE_TYPES, ADMIN_IMAGE_MAX_BYTES } from '../_shared/uploadRules.ts';
// Tour code -> R2 folder name mapping (matches playerHeadshot.ts)
const TOUR_FOLDER: Record<string, string> = {
  pga: 'PGA Tour',
  euro: 'DP World Tour',
  lpga: 'LPGA',
  pgad: 'Korn Ferry',
  champ: 'PGA Champions',
};

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

// AWS Sig V4 helper. canonicalPath is the already-encoded object path and goes
// into the canonical request as-is; deriving it from new URL(url).pathname can
// re-normalise characters and break the signature.
async function signRequest(
  method: string,
  url: string,
  canonicalPath: string,
  body: ArrayBuffer | null,
  accessKeyId: string,
  secretAccessKey: string,
  accountId: string,
  contentType: string,
) {
  const encoder = new TextEncoder();
  const parsedUrl = new URL(url);

  const amzDateTime = new Date().toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDateTime.slice(0, 8);
  const region = 'auto';
  const service = 's3';

  const contentHash = body
    ? Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', body))).map(b => b.toString(16).padStart(2, '0')).join('')
    : 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'; // empty hash

  const canonicalHeaders = `host:${parsedUrl.host}\nx-amz-content-sha256:${contentHash}\nx-amz-date:${amzDateTime}\n`;
  const signedHeaders = 'host;x-amz-content-sha256;x-amz-date';
  const canonicalRequest = `${method}\n${canonicalPath}\n\n${canonicalHeaders}\n${signedHeaders}\n${contentHash}`;

  const crHash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(canonicalRequest)))).map(b => b.toString(16).padStart(2, '0')).join('');
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = `AWS4-HMAC-SHA256\n${amzDateTime}\n${credentialScope}\n${crHash}`;

  // Derive signing key
  const getSignatureKey = async (key: string) => {
    let k = await crypto.subtle.importKey('raw', encoder.encode(`AWS4${key}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    let sig = await crypto.subtle.sign('HMAC', k, encoder.encode(dateStamp));
    k = await crypto.subtle.importKey('raw', sig, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    sig = await crypto.subtle.sign('HMAC', k, encoder.encode(region));
    k = await crypto.subtle.importKey('raw', sig, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    sig = await crypto.subtle.sign('HMAC', k, encoder.encode(service));
    k = await crypto.subtle.importKey('raw', sig, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    sig = await crypto.subtle.sign('HMAC', k, encoder.encode('aws4_request'));
    return sig;
  };

  const signingKey = await getSignatureKey(secretAccessKey);
  const sk = await crypto.subtle.importKey('raw', signingKey, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = Array.from(new Uint8Array(await crypto.subtle.sign('HMAC', sk, encoder.encode(stringToSign)))).map(b => b.toString(16).padStart(2, '0')).join('');

  const headers: Record<string, string> = {
    'x-amz-content-sha256': contentHash,
    'x-amz-date': amzDateTime,
    'Authorization': `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
  };
  if (contentType) headers['Content-Type'] = contentType;

  return headers;
}

serve(async (req) => {
  const corsHeaders = corsFor(req.headers.get('Origin'));
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Auth check — admin only
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) throw new Error('Unauthorized');

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) throw new Error('Unauthorized');

    // Check admin membership
    const { data: membership } = await supabase
      .from('admin_memberships')
      .select('role, expires_at')
      .eq('user_id', user.id)
      .maybeSingle();

    // Brief 233: any role as before, and not expired.
    if (!membershipLive(membership)) throw new Error('Forbidden: admin access required');

    // R2 credentials
    const accountId = Deno.env.get('CLOUDFLARE_ACCOUNT_ID')!;
    const accessKeyId = Deno.env.get('R2_ACCESS_KEY_ID')!;
    const secretAccessKey = Deno.env.get('R2_SECRET_ACCESS_KEY')!;
    const bucket = Deno.env.get('R2_HEADSHOTS_BUCKET') || 'player-headshots';
    const publicBaseUrl = Deno.env.get('R2_HEADSHOTS_PUBLIC_BASE_URL')!;

    if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
      throw new Error('Missing R2 headshot credentials');
    }

    const contentType = req.headers.get('content-type') || '';

    // DELETE: remove a headshot
    if (req.method === 'DELETE') {
      const { playerName: rawName, tourCode } = await req.json();
      if (!rawName) throw new Error('playerName required');
      // Brief 230: a name with a slash, a backslash or ".." never reaches a storage key.
      const playerName = safeObjectName(rawName);
      if (!playerName) {
        return new Response(JSON.stringify({ error: 'Invalid player name' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const normalizedTourCode = typeof tourCode === 'string' ? tourCode.toLowerCase() : '';
      if (refuseRetiredTour('manage-player-headshot', normalizedTourCode)) throw new Error('Tour retired');
      const folder = TOUR_FOLDER[normalizedTourCode] || 'Misc';
      const objectKey = `${folder}/${objectName(folder, playerName)}.webp`;
      const deletePath = objectPath(bucket, folder, playerName);
      const deleteUrl = `https://${accountId}.r2.cloudflarestorage.com${deletePath}`;

      const headers = await signRequest('DELETE', deleteUrl, deletePath, null, accessKeyId, secretAccessKey, accountId, '');
      const resp = await fetch(deleteUrl, { method: 'DELETE', headers });

      if (!resp.ok && resp.status !== 404) {
        // R2's XML body carries the canonical request and signature: log it
        // server-side only, never return it to the admin toast.
        console.error('R2 delete failed body:', await resp.text());
        throw new Error(`R2 delete failed: ${resp.status}`);
      }

      return new Response(JSON.stringify({ success: true, deleted: objectKey }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST: upload a new headshot (multipart form)
    if (req.method === 'POST') {
      const formData = await req.formData();
      const file = formData.get('file') as File;
      const rawName = formData.get('playerName') as string;
      const tourCode = formData.get('tourCode') as string;
      const oldTourCode = formData.get('oldTourCode') as string | null;

      if (!file || !rawName) throw new Error('file and playerName required');
      // Brief 230: a name with a slash, a backslash or ".." never reaches a storage key.
      const playerName = safeObjectName(rawName);
      if (!playerName) {
        return new Response(JSON.stringify({ error: 'Invalid player name' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const fileContent = await file.arrayBuffer();
      // Brief 228: jpeg, png or webp only, 5 MB at most, judged on the bytes received.
      const headshotCheck = checkImageBytes(new Uint8Array(fileContent), ADMIN_IMAGE_TYPES, ADMIN_IMAGE_MAX_BYTES);
      if (!headshotCheck.ok) {
        return new Response(JSON.stringify({ error: headshotCheck.error }), {
          status: headshotCheck.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const normalizedTourCode = typeof tourCode === 'string' ? tourCode.toLowerCase() : '';
      if (refuseRetiredTour('manage-player-headshot', normalizedTourCode)) throw new Error('Tour retired');
      const normalizedOldTourCode = typeof oldTourCode === 'string' ? oldTourCode.toLowerCase() : null;
      const folder = TOUR_FOLDER[normalizedTourCode] || 'Misc';

      // If there was an old photo to remove (could be in a different tour folder)
      const oldFolder = normalizedOldTourCode ? (TOUR_FOLDER[normalizedOldTourCode] || 'Misc') : folder;
      if (oldFolder) {
        const oldDeletePath = objectPath(bucket, oldFolder, playerName);
        const oldDeleteUrl = `https://${accountId}.r2.cloudflarestorage.com${oldDeletePath}`;
        const delHeaders = await signRequest('DELETE', oldDeleteUrl, oldDeletePath, null, accessKeyId, secretAccessKey, accountId, '');
        await fetch(oldDeleteUrl, { method: 'DELETE', headers: delHeaders }).catch(() => {});
      }


      const uploadPath = objectPath(bucket, folder, playerName);
      const uploadUrl = `https://${accountId}.r2.cloudflarestorage.com${uploadPath}`;
      const upHeaders = await signRequest('PUT', uploadUrl, uploadPath, fileContent, accessKeyId, secretAccessKey, accountId, 'image/webp');
      const upResp = await fetch(uploadUrl, { method: 'PUT', headers: upHeaders, body: fileContent });

      if (!upResp.ok) {
        // R2's XML body carries the canonical request and signature: log it
        // server-side only, never return it to the admin toast.
        console.error('R2 upload failed body:', await upResp.text());
        throw new Error(`R2 upload failed: ${upResp.status}`);
      }

      const publicUrl = `${publicBaseUrl}/${s3Encode(folder)}/${s3Encode(objectName(folder, playerName))}.webp`;

      return new Response(JSON.stringify({ success: true, publicUrl, folder, playerName }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('manage-player-headshot error:', (error as Error).message);
    const status = (error as Error).message.includes('Unauthorized') ? 401
      : (error as Error).message.includes('Forbidden') ? 403
      : 500;
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
