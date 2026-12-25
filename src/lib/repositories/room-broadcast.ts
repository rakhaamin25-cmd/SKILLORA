import { createClient } from "@supabase/supabase-js";

export async function notifyRoomChanged(roomId: string): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes("your-project")) return;
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const channel = client.channel(`skillora-room:${roomId}`);
  try {
    await channel.httpSend("changed", { changed: true });
  } catch {
    // Periodic refresh remains available if the broadcast service is down.
  } finally {
    await client.removeChannel(channel);
  }
}
