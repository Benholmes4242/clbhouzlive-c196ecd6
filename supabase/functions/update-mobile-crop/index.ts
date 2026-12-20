import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { normalizeError } from '../_shared/normalize-error.ts';

import { corsFor } from '../_shared/cors.ts';
import { internalOrAdmin } from '../_shared/callerAuth.ts';
serve(async (req) => {
  const corsHeaders = corsFor(req.headers.get('Origin'));
  console.log('Update mobile crop function called');
  
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  // Brief 228: admins only (and the internal secret, for a scheduled job). Fails closed.
  const adminDenied = await internalOrAdmin(req, corsHeaders);
  if (adminDenied) return adminDenied;


  try {
    // Create Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get request data
    const { userId, cropData } = await req.json();
    
    console.log('Updating mobile crop for user:', userId, 'with data:', cropData);

    if (!userId || !cropData) {
      throw new Error('Missing userId or cropData');
    }

    // Update the user profile with mobile crop data
    const { data, error } = await supabase
      .from('user_profiles')
      .update({
        mobile_crop_x: cropData.mobile_crop_x,
        mobile_crop_y: cropData.mobile_crop_y,
        mobile_crop_width: cropData.mobile_crop_width,
        mobile_crop_height: cropData.mobile_crop_height,
        updated_at: cropData.updated_at
      })
      .eq('user_id', userId);

    if (error) {
      console.error('Database error:', error);
      throw error;
    }

    console.log('Mobile crop updated successfully');
    
    return new Response(
      JSON.stringify({ success: true, data }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    );

  } catch (error) {
    const err = normalizeError(error);
    console.error('Error updating mobile crop:', err.message);
    
    return new Response(
      JSON.stringify({ 
        error: err.message || 'Failed to update mobile crop',
        success: false 
      }),
      { 
        status: 500,
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    );
  }
});