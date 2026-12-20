import { serve } from "https://deno.land/std@0.220.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.58.0';

import { corsFor } from '../_shared/cors.ts';
import { requireMember } from '../_shared/callerAuth.ts';
import { checkImageBytes, MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES } from '../_shared/uploadRules.ts';
const EXTENSION_FOR: Record<string, string> = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/heic': 'heic', 'image/heif': 'heif',
};
console.log('🔍 Starting cloudflare-r2-upload function');

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

serve(async (req) => {
  const corsHeaders = corsFor(req.headers.get('Origin'));
  console.log('📤 R2 Upload request received');
  
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    console.log('✅ Handling CORS preflight request');
    return new Response(null, { headers: corsHeaders });
  }

  // Brief 228 5c: a signed-in member, checked before anything else, on every
  // path. The public app key is not a member.
  const member = await requireMember(req, corsHeaders);
  if (member instanceof Response) return member;
  const refuse = (status: number, error: string) => new Response(JSON.stringify({ success: false, error }), {
    status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
  // Refuse an oversized body before it is read (the form adds a little on top).
  const declaredLength = Number(req.headers.get('content-length') ?? '0');
  if (req.method === 'POST' && declaredLength > MEMBER_IMAGE_MAX_BYTES + 64 * 1024) return refuse(413, 'File too large');

  // Health check endpoint
  if (req.method === 'GET') {
    console.log('🏓 Health check endpoint hit');
    return new Response(JSON.stringify({ ok: true, service: 'cloudflare-r2-upload' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  console.log('📋 Processing POST request for R2 upload');

  try {
    // Get R2 credentials (S3-compatible)
    console.log('🔧 Checking R2 credentials');
    const r2AccountId = Deno.env.get('CLOUDFLARE_ACCOUNT_ID');
    const r2AccessKeyId = Deno.env.get('R2_ACCESS_KEY_ID');
    const r2SecretAccessKey = Deno.env.get('R2_SECRET_ACCESS_KEY');
    const r2Bucket = Deno.env.get('R2_BUCKET') || 'clbhouz-media';
    const r2PublicBaseUrl = Deno.env.get('R2_PUBLIC_BASE_URL') || 'https://media.clbhouz.co.uk';

    console.log('🔧 R2 credential check results:', {
      hasAccountId: !!r2AccountId,
      hasAccessKeyId: !!r2AccessKeyId,
      hasSecretAccessKey: !!r2SecretAccessKey,
      bucket: r2Bucket,
      publicBaseUrl: r2PublicBaseUrl
    });

    if (!r2AccountId || !r2AccessKeyId || !r2SecretAccessKey) {
      console.error('❌ Missing required R2 credentials');
      return new Response(JSON.stringify({ 
        success: false,
        error: 'R2 credentials not configured. Need CLOUDFLARE_ACCOUNT_ID, R2_ACCESS_KEY_ID, and R2_SECRET_ACCESS_KEY'
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const user = { id: member.id };

    console.log('📋 Parsing form data');
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const fileName = formData.get('fileName') as string;
    const bucketType = formData.get('bucketType') as string;
    
    console.log('📋 Form data parsed:', {
      hasFile: !!file,
      fileName: fileName,
      bucketType: bucketType,
      fileSize: file?.size,
      fileType: file?.type
    });
    
    if (!file || !fileName) {
      console.error('❌ Missing required parameters:', { hasFile: !!file, hasFileName: !!fileName });
      throw new Error('Missing required parameters: file or fileName');
    }

    // Generate unique file path
    console.log('📁 Generating file path');
    // Get file content as array buffer
    console.log('🚀 Preparing file content');
    const fileContent = await file.arrayBuffer();
    console.log('✅ File content prepared, size:', fileContent.byteLength);
    // Photos only, 20 MB at most, judged on the bytes received and never on
    // the declared type or the file's name.
    const imageCheck = checkImageBytes(new Uint8Array(fileContent), MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES);
    if (!imageCheck.ok) return refuse(imageCheck.status, imageCheck.error);

    // The object key is built here, under the caller's own folder: the
    // extension comes from the bytes, and the folder name is a plain label.
    const fileExtension = EXTENSION_FOR[imageCheck.type] ?? 'jpg';
    const safeBucketType = typeof bucketType === 'string' && /^[a-z0-9-]{1,64}$/.test(bucketType) ? bucketType : 'course-media';
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2);
    const uniqueFileName = `${timestamp}-${randomId}.${fileExtension}`;
    const fullPath = `${user.id}/${safeBucketType}/${uniqueFileName}`;

    console.log('📁 File path generated:', {
      originalFileName: fileName,
      uniqueFileName: uniqueFileName,
      bucketType: bucketType,
      fileSize: file.size,
      userId: user.id,
      fullPath: fullPath,
      targetBucket: r2Bucket
    });

    // Upload to R2 using S3-compatible API
    console.log('🚀 Starting R2 upload via S3-compatible API');
    const uploadUrl = `https://${r2AccountId}.r2.cloudflarestorage.com/${r2Bucket}/${fullPath}`;
    
    // Generate AWS Signature Version 4
    const amzDateTime = new Date().toISOString().replace(/[:-]|\.\d{3}/g, ''); // YYYYMMDDTHHMMSSZ
    const dateStamp = amzDateTime.slice(0, 8); // YYYYMMDD
    const region = 'auto';
    const service = 's3';
    
    // Create signing key
    const encoder = new TextEncoder();
    const getSignatureKey = async (key: string, dateStamp: string, regionName: string, serviceName: string) => {
      const kDate = await crypto.subtle.importKey(
        'raw',
        encoder.encode(`AWS4${key}`),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
      );
      const kDateSig = await crypto.subtle.sign('HMAC', kDate, encoder.encode(dateStamp));
      
      const kRegion = await crypto.subtle.importKey('raw', kDateSig, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      const kRegionSig = await crypto.subtle.sign('HMAC', kRegion, encoder.encode(regionName));
      
      const kService = await crypto.subtle.importKey('raw', kRegionSig, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      const kServiceSig = await crypto.subtle.sign('HMAC', kService, encoder.encode(serviceName));
      
      const kSigning = await crypto.subtle.importKey('raw', kServiceSig, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      const kSigningSig = await crypto.subtle.sign('HMAC', kSigning, encoder.encode('aws4_request'));
      
      return kSigningSig;
    };

    // Calculate content hash
    const contentHash = await crypto.subtle.digest('SHA-256', fileContent);
    const contentHashHex = Array.from(new Uint8Array(contentHash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    // Build canonical request
    const canonicalUri = `/${r2Bucket}/${fullPath}`;
    const canonicalQueryString = '';
    const canonicalHeaders = `host:${r2AccountId}.r2.cloudflarestorage.com\nx-amz-content-sha256:${contentHashHex}\nx-amz-date:${amzDateTime}\n`;
    const signedHeaders = 'host;x-amz-content-sha256;x-amz-date';
    const canonicalRequest = `PUT\n${canonicalUri}\n${canonicalQueryString}\n${canonicalHeaders}\n${signedHeaders}\n${contentHashHex}`;

    // Create string to sign
    const canonicalRequestHash = await crypto.subtle.digest('SHA-256', encoder.encode(canonicalRequest));
    const canonicalRequestHashHex = Array.from(new Uint8Array(canonicalRequestHash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    
    const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
    const stringToSign = `AWS4-HMAC-SHA256\n${amzDateTime}\n${credentialScope}\n${canonicalRequestHashHex}`;

    // Generate signature
    const signingKey = await getSignatureKey(r2SecretAccessKey, dateStamp, region, service);
    const signatureKey = await crypto.subtle.importKey('raw', signingKey, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const signatureBuffer = await crypto.subtle.sign('HMAC', signatureKey, encoder.encode(stringToSign));
    const signature = Array.from(new Uint8Array(signatureBuffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    // Build authorization header
    const authorizationHeader = `AWS4-HMAC-SHA256 Credential=${r2AccessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

    const uploadResponse = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'x-amz-content-sha256': contentHashHex,
        'x-amz-date': amzDateTime,
        'Authorization': authorizationHeader,
        'Content-Type': imageCheck.type,
      },
      body: fileContent,
    });

    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text();
      console.error('❌ R2 upload failed:', errorText);
      throw new Error(`R2 upload failed: ${uploadResponse.status} - ${errorText}`);
    }
    
    console.log('✅ R2 upload successful');

    // Construct the public URL
    console.log('🔗 Generating public URL');
    const publicUrl = `${r2PublicBaseUrl}/${fullPath}`;

    console.log('✅ Upload process completed successfully:', {
      publicUrl,
      fileName: uniqueFileName,
      bucketType,
      fullPath
    });

    return new Response(JSON.stringify({
      success: true,
      publicUrl,
      fileName: uniqueFileName,
      fullPath
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('❌ Exception caught in R2 upload function:', (error as Error).message);
    console.error('❌ Error stack:', (error as Error).stack);
    
    return new Response(JSON.stringify({ 
      error: (error as Error).message,
      success: false,
      errorType: (error as Error).constructor.name
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});