import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ?? 'https://pjffdousqhcnwtcnkgqj.supabase.co';

const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBqZmZkb3VzcWhjbnd0Y25rZ3FqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2ODc3NTMsImV4cCI6MjA4NjI2Mzc1M30.4nrK2hH2ci1IARPXIxTOMUWM7sTz1M1tu-Y5cwlma_I';

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
