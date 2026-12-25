const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

function repository() {
  const records = new Map();
  const store = { users: [{ id: "student", xp: 100, streakDays: 2 }], evaluations: [],
    skillProfiles: [], goals: [], assessmentResults: [], notifications: [], institutions: [], subscriptions: [] };
  const client = {
    async query(sql, values) {
      if (sql.includes("INSERT INTO")) {
        const [kind, record_id, owner_id, json] = values;
        records.set(`${kind}:${record_id}`, { kind, record_id, owner_id, value: JSON.parse(json) });
      }
    },
    release() {},
  };
  const pool = {
    async connect() { return client; },
    async query(_sql, [kinds, owner]) {
      return { rows: [...records.values()].filter((row) => kinds.includes(row.kind) && (!owner || row.owner_id === owner)) };
    },
  };
  const source = fs.readFileSync("src/lib/repositories/learning.ts", "utf8");
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const module = { exports: {} };
  const dependencies = (name) => {
    if (name === "@/lib/repositories/postgres") return { getDatabasePool: () => pool };
    if (name === "@/lib/store/db") return { readStore: () => store, writeStore: () => {} };
    throw new Error(name);
  };
  new Function("require", "module", "exports", output)(dependencies, module, module.exports);
  return { ...module.exports, store };
}

test("learning records persist and merge into the application view", async () => {
  const repo = repository();
  await repo.saveLearningRecords(repo.store, [
    { kind: "goal", id: "goal-1", ownerId: "student", value: { id: "goal-1", userId: "student", title: "Practice" } },
    { kind: "progress", id: "student", ownerId: "student", value: { xp: 240, streakDays: 3 } },
  ]);
  const result = await repo.readLearningStore(["goal", "progress"], "student");
  assert.equal(result.goals[0].title, "Practice");
  assert.equal(result.users[0].xp, 240);
  assert.equal(repo.store.users[0].xp, 100);
});

test("editing a learning record replaces its previous value", async () => {
  const repo = repository();
  const record = { kind: "goal", id: "goal-1", ownerId: "student", value: { id: "goal-1", status: "in_progress" } };
  await repo.saveLearningRecords(repo.store, [record]);
  await repo.saveLearningRecords(repo.store, [{ ...record, value: { ...record.value, status: "completed" } }]);
  const result = await repo.readLearningStore(["goal"], "student");
  assert.equal(result.goals.length, 1);
  assert.equal(result.goals[0].status, "completed");
});
