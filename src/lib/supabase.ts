import { createClient } from '@supabase/supabase-js';

/**
 * Supabase Client Initialization
 * Project: emr09147-create
 * 
 * Note: Initializing with user-provided URL and Publishable Key.
 */

const supabaseUrl = 'https://emr09147-create.supabase.co';
const supabaseAnonKey = 'sb_publishable_bPcmORyyHjAKUkzlNdtSSQ_Ve6LHuvw';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
