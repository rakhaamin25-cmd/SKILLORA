import { getDatabasePool } from "@/lib/repositories/postgres";
import { notifyRoomChanged } from "@/lib/repositories/room-broadcast";
import { readStore, writeStore } from "@/lib/store/db";
import type { GameSession } from "@/lib/types";

export interface RoomSnapshot {
  room: GameSession;
  revision: number;
}

type RoomRow = { state: GameSession; revision: number };
export async function listRooms(): Promise<GameSession[]> {
  const pool = getDatabasePool();
  if (!pool) return structuredClone(readStore().sessions);
  const result = await pool.query<RoomRow>(
    "SELECT state, revision FROM skillora_runtime.room_states ORDER BY updated_at DESC"
  );
  return result.rows.map((row) => row.state);
}

export async function findRoom(idOrCode: string): Promise<RoomSnapshot | null> {
  const pool = getDatabasePool();
  if (!pool) {
    const room = readStore().sessions.find((item) =>
      item.id === idOrCode || item.roomCode.toUpperCase() === idOrCode.toUpperCase()
    );
    return room ? { room: structuredClone(room), revision: 0 } : null;
  }
  const result = await pool.query<RoomRow>(
    "SELECT state, revision FROM skillora_runtime.room_states WHERE id = $1 OR room_code = $2 LIMIT 1",
    [idOrCode, idOrCode.toUpperCase()]
  );
  const row = result.rows[0];
  return row ? { room: row.state, revision: row.revision } : null;
}

export async function createRoom(room: GameSession): Promise<boolean> {
  const pool = getDatabasePool();
  if (!pool) {
    const store = readStore();
    if (store.sessions.some((item) => item.id === room.id || item.roomCode === room.roomCode)) return false;
    store.sessions.unshift(room);
    writeStore(store);
    return true;
  }
  const result = await pool.query(
    "INSERT INTO skillora_runtime.room_states (id, room_code, state) VALUES ($1, $2, $3::jsonb) ON CONFLICT DO NOTHING",
    [room.id, room.roomCode.toUpperCase(), JSON.stringify(room)]
  );
  return result.rowCount === 1;
}

export async function updateRoom(room: GameSession, revision: number): Promise<boolean> {
  const pool = getDatabasePool();
  if (!pool) {
    const store = readStore();
    const index = store.sessions.findIndex((item) => item.id === room.id);
    if (index < 0) return false;
    store.sessions[index] = room;
    writeStore(store);
    await notifyRoomChanged(room.id);
    return true;
  }
  const result = await pool.query(
    "UPDATE skillora_runtime.room_states SET state = $1::jsonb, revision = revision + 1, updated_at = now() WHERE id = $2 AND revision = $3",
    [JSON.stringify(room), room.id, revision]
  );
  if (result.rowCount !== 1) return false;
  await notifyRoomChanged(room.id);
  return true;
}
