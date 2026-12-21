import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { normalizeError } from '../_shared/normalize-error.ts';

import { corsFor } from '../_shared/cors.ts';
import { forbidden, isFullAdmin, requireMember } from '../_shared/callerAuth.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { courseQuote, type QuoteStore } from './courseQuote.ts';
const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

const MODEL = 'gpt-4o-mini';

/** The AI call and clean-up, exactly as before Brief 229. */
async function generateQuote(courseName: string): Promise<string> {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { 
            role: 'system', 
            content: 'You are a golf expert with knowledge of famous quotes about golf courses. When asked for the best quote about a specific golf course, provide multiple options but clearly mark your "Top Pick" at the beginning of your response. The Top Pick should be the most famous, authentic, or meaningful quote about that specific course.' 
          },
          { 
            role: 'user', 
            content: `best quote about ${courseName}` 
          }
        ],
        max_tokens: 60,
        temperature: 0.9,
      }),
    });

    if (!response.ok) {
      console.error('OpenAI API error:', await response.text());
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const fullResponse = data.choices[0].message.content.trim();
    
    // Extract and clean the quote from the response
    let quote = fullResponse;
    
    // Remove "Top Pick:" prefix if present
    quote = quote.replace(/^Top Pick[:\-]?\s*/i, '').trim();
    
    // Clean up markdown formatting and ** artifacts
    quote = quote.replace(/\*\*/g, '').replace(/^\*+|\*+$/g, '').trim();
    
    // Stop at "Additional Options:" or numbered lists
    quote = quote.split(/Additional Options:|(?:^|\s)[1-9]\./)[0].trim();
    
    // Extract content within quotation marks if present
    const quotedMatch = quote.match(/[""]([^"""]+)[""]/) || quote.match(/"([^"]+)"/);
    if (quotedMatch) {
      quote = quotedMatch[1].trim();
    } else {
      // If no quotes found, take the first complete sentence
      const sentenceMatch = quote.match(/^[^.!?]*[.!?]/);
      if (sentenceMatch) {
        quote = sentenceMatch[0].trim();
      } else {
        // Take content up to first newline or period
        const firstPart = quote.split(/[\n\r]|\.(?=\s)/)[0];
        if (firstPart && firstPart.length > 10) {
          quote = firstPart.trim();
          if (!quote.endsWith('.')) {
            quote += '.';
          }
        }
      }
    }
    
    // Remove any remaining attribution (— Author Name)
    quote = quote.replace(/\s*—\s*.+$/, '').trim();
    
    // Final fallback
    if (!quote || quote === '' || quote.length < 5) {
      quote = 'A golf experience like no other';
    }

    return quote;
}

// Brief 229: the stored quote, written by the server only.
function quoteStore(): QuoteStore {
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  return {
    async course(id) {
      const { data, error } = await db.from('golf_courses').select('name, country').eq('id', id).maybeSingle();
      if (error) throw new Error('Course lookup failed');
      return data ? { name: data.name as string, country: (data.country as string | null) ?? null } : null;
    },
    async stored(id) {
      const { data, error } = await db.from('course_ai_quotes').select('quote, generated_at').eq('course_id', id).maybeSingle();
      if (error) throw new Error('Quote lookup failed');
      return data ? { quote: data.quote as string, generated_at: data.generated_at as string } : null;
    },
    async insert(row) {
      const { error } = await db.from('course_ai_quotes').insert(row);
      if (!error) return 'inserted';
      if (error.code === '23505') return 'exists';
      throw new Error('Quote save failed');
    },
    async replaceIfOlder(row, cutoffIso) {
      const { error } = await db.from('course_ai_quotes')
        .update({ quote: row.quote, model: row.model, generated_at: row.generated_at })
        .eq('course_id', row.course_id).lt('generated_at', cutoffIso);
      if (error) throw new Error('Quote save failed');
    },
  };
}

serve(async (req) => {
  const corsHeaders = corsFor(req.headers.get('Origin'));
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  // Brief 228 5k: a signed-in member, checked before anything else.
  const member = await requireMember(req, corsHeaders);
  if (member instanceof Response) return member;
  // Brief 233: full admins only until the quote card is switched on; it then needs a per-member limit.
  if (!(await isFullAdmin(member))) return forbidden(corsHeaders);

  try {
    // Brief 229: only the course id is read. Name and country come from the
    // database; the request body is never logged.
    const body = await req.json().catch(() => null);
    const result = await courseQuote(body?.courseId, quoteStore(), generateQuote, MODEL);
    if (result.status === 400) {
      return new Response(JSON.stringify({ error: result.error }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ quote: result.quote }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const err = normalizeError(error);
    console.error('Error in generate-course-quote function:', err.name, err.message, err.stack);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});