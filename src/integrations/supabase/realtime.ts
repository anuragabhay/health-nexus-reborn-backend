
import { supabase } from './client';
import { SupabaseRPC } from '@/components/health-data/types';

/**
 * Enable realtime features for a specific table
 * @param tableName The name of the table to enable realtime for
 * @returns Promise resolving to success or error
 */
export const enableRealtimeForTable = async (tableName: string): Promise<{ success: boolean; error?: any }> => {
  try {
    // Fixed: Correctly specify the input Params and Return types for the RPC call
    const { error } = await supabase.rpc<
      SupabaseRPC['enable_realtime_for_table']['Params'], 
      SupabaseRPC['enable_realtime_for_table']['Returns']
    >('enable_realtime_for_table', {
      table_name: tableName
    });
    
    if (error) {
      console.error(`Error enabling realtime for ${tableName}:`, error);
      return { success: false, error };
    }
    
    return { success: true };
  } catch (err) {
    console.error(`Failed to enable realtime for ${tableName}:`, err);
    return { success: false, error: err };
  }
};

/**
 * Create a subscription channel for a specific table and user
 * @param tableName The table to subscribe to
 * @param userId The user ID to filter events by
 * @param callback Function to call when events are received
 * @returns The channel object, which should be unsubscribed when component unmounts
 */
export const subscribeToTable = (
  tableName: string, 
  userId: string,
  callback: (payload: any) => void
) => {
  // Create channel name
  const channelName = `${tableName}_changes_${userId.slice(0, 8)}`;
  
  const channel = supabase
    .channel(channelName)
    .on('postgres_changes', 
      {
        event: '*', 
        schema: 'public', 
        table: tableName,
        filter: `user_id=eq.${userId}`
      }, 
      (payload) => {
        console.log(`Realtime update for ${tableName}:`, payload);
        callback(payload);
      }
    )
    .subscribe((status) => {
      console.log(`Realtime subscription status for ${tableName}:`, status);
    });
  
  return channel;
};
