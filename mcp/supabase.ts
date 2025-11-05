import { SupabaseClient } from '@supabase/supabase-js';
import { MCPToolResult } from './types';

export async function executeSupabaseSQL(
  supabase: SupabaseClient,
  query: string
): Promise<MCPToolResult> {
  try {
    const { data, error } = await supabase.rpc('exec_sql', { sql: query });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function readSupabaseSchema(
  supabase: SupabaseClient
): Promise<MCPToolResult> {
  try {
    const { data, error } = await supabase
      .from('information_schema.tables')
      .select('*')
      .eq('table_schema', 'public');

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
