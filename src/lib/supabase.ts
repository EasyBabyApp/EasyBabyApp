import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_Bolt_Database_URL;
const supabaseAnonKey = import.meta.env.VITE_Bolt_Database_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Baby {
  baby_id: string;
  user_id: string;
  identifier: string;
  color_index: number;
  created_at: string;
  updated_at: string;
}

export interface FeedEntry {
  entry_id: string;
  baby_id: string;
  start_time: string;
  end_time: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
}
