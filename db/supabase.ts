import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabaseClient: SupabaseClient<any> | null = null;
let systemSupabaseClient: SupabaseClient<any> | null = null;

/**
 * Get system Supabase client for Agent-OS orchestration tracking (frontend).
 * Uses NEXT_PUBLIC_SYSTEM_SUPABASE_URL and NEXT_PUBLIC_SYSTEM_SUPABASE_KEY environment variables.
 */
export function getSystemSupabaseClient(): SupabaseClient<any> {
  if (!systemSupabaseClient) {
    const url = process.env.NEXT_PUBLIC_SYSTEM_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SYSTEM_SUPABASE_KEY;

    if (!url || !key) {
      throw new Error(
        'System Supabase credentials not configured. ' +
        'Set NEXT_PUBLIC_SYSTEM_SUPABASE_URL and NEXT_PUBLIC_SYSTEM_SUPABASE_KEY environment variables.'
      );
    }

    systemSupabaseClient = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    });
  }

  return systemSupabaseClient;
}

export function getSupabaseClient(url: string, serviceKey: string): SupabaseClient<any> {
  // Create a new client for each request with user credentials
  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
}

export function createSupabaseClient(url: string, serviceKey: string): SupabaseClient<any> {
  if (!supabaseClient) {
    supabaseClient = createClient(url, serviceKey);
  }
  return supabaseClient;
}
