import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { internalOrAdmin } from '../_shared/callerAuth.ts';
import { checkImageBytes, MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES } from '../_shared/uploadRules.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }
  // Brief 228: admins only (and the internal secret, for a scheduled job). Fails closed.
  const adminDenied = await internalOrAdmin(req, corsHeaders);
  if (adminDenied) return adminDenied;


  try {
    // Get the form data from the request
    const formData = await req.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return new Response(
        JSON.stringify({ success: false, error: 'No file provided' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Brief 230: the Brief 228 image rules, judged on the bytes received:
    // jpeg, png, webp, heic, heif or gif, 20 MB at most.
    if (typeof file.size === 'number' && file.size > MEMBER_IMAGE_MAX_BYTES) {
      return new Response(JSON.stringify({ success: false, error: 'File too large' }), {
        status: 413, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    const fileBuffer = await file.arrayBuffer()
    const imageCheck = checkImageBytes(new Uint8Array(fileBuffer), MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES)
    if (!imageCheck.ok) {
      return new Response(JSON.stringify({ success: false, error: imageCheck.error }), {
        status: imageCheck.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Get R2 configuration from Supabase secrets
    const r2AccountId = Deno.env.get('R2_ACCOUNT_ID')
    const r2AccessKeyId = Deno.env.get('R2_ACCESS_KEY_ID')
    const r2SecretAccessKey = Deno.env.get('R2_SECRET_ACCESS_KEY')
    const r2BucketName = Deno.env.get('R2_BUCKET_NAME')

    if (!r2AccountId || !r2AccessKeyId || !r2SecretAccessKey || !r2BucketName) {
      console.error('Missing R2 configuration')
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'R2 configuration not found. Please set up R2 credentials in Supabase secrets.' 
        }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Generate a unique filename
    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(2, 15)
    // The extension follows the type the bytes show, never the name sent.
    const fileExtension = imageCheck.type === 'image/jpeg' ? 'jpg' : imageCheck.type.split('/')[1]
    const fileName = `profile-photos/${timestamp}-${randomString}.${fileExtension}`

    // Create the R2 endpoint URL
    const r2Endpoint = `https://${r2AccountId}.r2.cloudflarestorage.com`
    const uploadUrl = `${r2Endpoint}/${r2BucketName}/${fileName}`


    // Upload to R2 using PUT request with AWS S3 compatible API
    const uploadResponse = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': imageCheck.type,
        'Authorization': `AWS4-HMAC-SHA256 Credential=${r2AccessKeyId}`, // Simplified for demo
      },
      body: fileBuffer,
    })

    if (!uploadResponse.ok) {
      console.error('R2 upload failed:', uploadResponse.status, uploadResponse.statusText)
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: `R2 upload failed: ${uploadResponse.statusText}` 
        }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Construct the public URL for the uploaded image
    const publicUrl = `https://pub-${r2AccountId}.r2.dev/${fileName}`

    return new Response(
      JSON.stringify({ 
        success: true, 
        imageUrl: publicUrl,
        fileName: fileName
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in r2-upload function:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'Internal server error' 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})