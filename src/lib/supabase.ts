import { createClient } from '@supabase/supabase-js';

/**
 * Supabase Client Initialization
 * Project Ref: tjvlpqyujqdfzcvtxwpx
 */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tjvlpqyujqdfzcvtxwpx.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseAnonKey && typeof window !== 'undefined') {
  console.warn('Supabase Anon Key is missing. Storage uploads will fail.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
