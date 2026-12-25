const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

function loadRooms(databaseUrl) {
  const rows = new Map();
  const store = { sessions: [] };
  class Pool {
    async query(sql, values = []) {
      if (sql.startsWith("INSERT")) {
        const [id, code, json] = values;
        if ([...rows.values()].some((row) => row.id === id || row.code === code)) return { rowCount: 0 };
        rows.set(id, { id, code, state: JSON.parse(json), revision: 0 });
        return { rowCount: 1 };
      }
      if (sql.startsWith("UPDATE")) {
        const [json, id, revision] = values;
        const row = rows.get(id);
        if (!row || row.revision !== revision) return { rowCount: 0 };
        row.state = JSON.parse(json);
        row.revision++;
        return { rowCount: 1 };
      }
      const result = [...rows.values()].filter((row) => !values.length || row.id === values[0] || row.code === values[1]);
      return { rows: structuredClone(result) };
    }
  }
  const source = fs.readFileSync("src/lib/repositories/rooms.ts", "utf8");
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const module = { exports: {} };
  const dependencies = (name) => {
    if (name === "@/lib/repositories/postgres") return { getDatabasePool: () => databaseUrl ? new Pool() : null };
    if (name === "@/lib/repositories/room-broadcast") return { notifyRoomChanged: async () => {} };
    if (name === "@/lib/store/db") return { readStore: () => store, writeStore: () => {} };
    throw new Error(name);
  };
  new Function("require", "module", "exports", "process", "globalThis", output)(
    dependencies, module, module.exports, { env: { DATABASE_URL: databaseUrl } }, {}
  );
  return module.exports;
}

for (const [name, url] of [["local", ""], ["postgres adapter", "test"]]) {
  test(`${name}: create and find rooms`, async () => {
    const rooms = loadRooms(url);
    const room = { id: "room-1", roomCode: "ABC123", title: "Workshop" };
    assert.equal(await rooms.createRoom(room), true);
    assert.equal(await rooms.createRoom(room), false);
    const snapshot = await rooms.findRoom("abc123");
    assert.equal(snapshot.room.title, "Workshop");
    snapshot.room.title = "Updated";
    assert.equal(await rooms.updateRoom(snapshot.room, snapshot.revision), true);
    assert.equal((await rooms.listRooms())[0].title, "Updated");
  });
}

test("postgres adapter rejects stale room revisions", async () => {
  const rooms = loadRooms("test");
  await rooms.createRoom({ id: "room-1", roomCode: "ABC123", title: "Workshop" });
  const first = await rooms.findRoom("room-1");
  const second = await rooms.findRoom("room-1");
  assert.equal(await rooms.updateRoom(first.room, first.revision), true);
  assert.equal(await rooms.updateRoom(second.room, second.revision), false);
});
