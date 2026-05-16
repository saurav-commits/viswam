import { createClient } from '@supabase/supabase-js';

/**
 * Supabase Client Initialization
 * Project Ref: tjvlpqyujqdfzcvtxwpx
 * 
 * Note: We are using the project URL and the Publishable API key provided.
 */

const supabaseUrl = 'https://tjvlpqyujqdfzcvtxwpx.supabase.co';
const supabaseAnonKey = 'sb_publishable_bPcmORyyHjAKUkzlNdtSSQ_Ve6LHuvw';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
