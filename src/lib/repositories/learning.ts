import { getDatabasePool } from "@/lib/repositories/postgres";
import { readStore, writeStore, type SkilloraStore } from "@/lib/store/db";

export type LearningKind = "evaluation" | "profile" | "goal" | "assessment" |
  "private_assessment" | "notification" | "program" | "subscription" | "progress" | "achievement";

export interface LearningRecord {
  kind: LearningKind;
  id: string;
  ownerId: string;
  value: unknown;
}

// Merge persisted records into the local demo baseline. Private records are
// requested only with a specific owner.
export async function readLearningStore(
  kinds: LearningKind[], ownerId?: string
): Promise<SkilloraStore> {
  if (kinds.includes("private_assessment") && !ownerId) {
    throw new Error("Private assessments require an owner");
  }
  const store = readStore();
  const pool = getDatabasePool();
  if (!pool) return store;
  const result = await pool.query<{ kind: LearningKind; owner_id: string; record_id: string; value: unknown }>(
    `SELECT kind, owner_id, record_id, value FROM skillora_runtime.learning_records
     WHERE kind = ANY($1::text[]) AND ($2::text IS NULL OR owner_id = $2)
     ORDER BY updated_at ASC`, [kinds, ownerId ?? null]
  );
  const next = structuredClone(store);
  function merge<T>(items: T[], value: T, key: (item: T) => string) {
    const index = items.findIndex((item) => key(item) === key(value));
    if (index < 0) items.unshift(value);
    else items[index] = value;
  }
  for (const row of result.rows) {
    switch (row.kind) {
      case "evaluation": merge(next.evaluations, row.value as SkilloraStore["evaluations"][number], (v) => v.id); break;
      case "profile": merge(next.skillProfiles, row.value as SkilloraStore["skillProfiles"][number], (v) => v.userId); break;
      case "goal": merge(next.goals, row.value as SkilloraStore["goals"][number], (v) => v.id); break;
      case "assessment":
      case "private_assessment":
        merge(next.assessmentResults, row.value as SkilloraStore["assessmentResults"][number], (v) => v.id); break;
      case "notification": merge(next.notifications, row.value as SkilloraStore["notifications"][number], (v) => v.id); break;
      case "achievement": {
        const badges = next.achievements[row.owner_id] ?? [];
        merge(badges, row.value as SkilloraStore["achievements"][string][number], (v) => v.id);
        next.achievements[row.owner_id] = badges;
        break;
      }
      case "program": {
        const institution = next.institutions.find((item) => item.id === row.owner_id);
        if (institution) merge(institution.programs, row.value as typeof institution.programs[number], (v) => v.id);
        break;
      }
      case "subscription": merge(next.subscriptions, row.value as SkilloraStore["subscriptions"][number], (v) => v.id); break;
      case "progress": {
        const user = next.users.find((item) => item.id === row.owner_id);
        const progress = row.value as { xp: number; streakDays: number };
        if (user) { user.xp = progress.xp; user.streakDays = progress.streakDays; }
        break;
      }
    }
  }
  return next;
}

export async function saveLearningRecords(store: SkilloraStore, records: LearningRecord[]): Promise<void> {
  const pool = getDatabasePool();
  if (!pool) {
    writeStore(store);
    return;
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const record of records) {
      await client.query(
        `INSERT INTO skillora_runtime.learning_records (kind, record_id, owner_id, value)
         VALUES ($1, $2, $3, $4::jsonb)
         ON CONFLICT (kind, record_id) DO UPDATE
         SET owner_id = EXCLUDED.owner_id, value = EXCLUDED.value, updated_at = now()`,
        [record.kind, record.id, record.ownerId, JSON.stringify(record.value)]
      );
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
