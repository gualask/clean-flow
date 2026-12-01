import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { rm, writeFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

import { makeTempWorkspace } from "./support/helpers.mjs";

const execFileAsync = promisify(execFile);
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT_PATH = path.join(REPO_ROOT, "skills", "cf-divergence", "scripts", "peer-check.mjs");

// A minimal SCIP (protobuf) encoder: documents with their occurrences.
const varint = (n) => {
  const out = [];
  do {
    let b = n & 0x7f;
    n = Math.floor(n / 128);
    if (n) b |= 0x80;
    out.push(b);
  } while (n);
  return Buffer.from(out);
};
const field = (num, wire, payload) =>
  Buffer.concat([varint((num << 3) | wire), wire === 2 ? Buffer.concat([varint(payload.length), payload]) : varint(payload)]);
const packed = (ints) => Buffer.concat(ints.map(varint));
const occurrence = ({ line, symbol, def = false }) =>
  Buffer.concat([field(1, 2, packed([line, 0, 1])), field(2, 2, Buffer.from(symbol)), field(3, 0, def ? 1 : 0)]);
const index = (documents) =>
  Buffer.concat(documents.map(({ path, occurrences }) =>
    field(2, 2, Buffer.concat([field(1, 2, Buffer.from(path)), ...occurrences.map((o) => field(2, 2, occurrence(o)))]))));

const SYMBOL = (file, descriptor) => `t . pkg 1 ${file.replace(/\.\w+$/, "").split("/").map((p) => `${p}/`).join("")}${descriptor}`;
const UPDATER = SYMBOL("core/update.rs", "Updater#");
const START = SYMBOL("core/update.rs", "Updater#start().");
const CHANGE = SYMBOL("core/update.rs", "Updater#change().");
const REPLY = SYMBOL("shared/reply.ts", "reply().");

// Two clients use Updater; only the TV calls change(), and a desktop test that calls it does not count.
// Four command files in three commands/ folders; three call reply(), one does not.
const DOCS = [
  { path: "core/update.rs", occurrences: [{ line: 0, symbol: UPDATER, def: true }, { line: 2, symbol: START, def: true }, { line: 6, symbol: CHANGE, def: true }] },
  { path: "apps/tv/setup.rs", occurrences: [{ line: 3, symbol: UPDATER }, { line: 4, symbol: START }, { line: 9, symbol: CHANGE }] },
  { path: "apps/desktop/main.rs", occurrences: [{ line: 1, symbol: UPDATER }, { line: 5, symbol: START }] },
  { path: "apps/desktop/tests/update.rs", occurrences: [{ line: 1, symbol: CHANGE }] },
  { path: "shared/reply.ts", occurrences: [{ line: 0, symbol: REPLY, def: true }] },
  { path: "a/commands/join.ts", occurrences: [{ line: 2, symbol: REPLY }] },
  { path: "b/commands/part.ts", occurrences: [{ line: 2, symbol: REPLY }] },
  { path: "c/commands/list.ts", occurrences: [{ line: 2, symbol: REPLY }] },
  { path: "c/commands/scrape.ts", occurrences: [] },
];

async function check(docs = DOCS) {
  const dir = await makeTempWorkspace("peer-check-");
  try {
    await writeFile(path.join(dir, "index.scip"), index(docs));
    const { stdout } = await execFileAsync(process.execPath, [SCRIPT_PATH, path.join(dir, "index.scip")]);
    return stdout;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test("peer-check names the method only one of two peers calls, with where it calls it, and leaves tests out", async () => {
  const out = await check();
  assert.match(out, /Two peers, methods only one of them calls: \n {2}apps\/tv calls Updater::change\(\) \(apps\/tv\/setup\.rs:10\); apps\/desktop uses Updater but not this method\n/);
  assert.doesNotMatch(out, /apps\/desktop calls/);
});

test("peer-check names the files of a role that skip a symbol most of them use", async () => {
  const out = await check();
  assert.match(out, /Peers by role, files a shared symbol skips: \n {2}reply: used by 3 of the 4 files in commands\/ folders; not by c\/commands\/scrape\.ts\n/);
});

test("peer-check says none when peers use what they share alike", async () => {
  const added = { "apps/desktop/main.rs": { line: 7, symbol: CHANGE }, "c/commands/scrape.ts": { line: 2, symbol: REPLY } };
  const same = DOCS.map((d) => (added[d.path] ? { ...d, occurrences: [...d.occurrences, added[d.path]] } : d));
  const out = await check(same);
  assert.match(out, /Two peers, methods only one of them calls: none/);
  assert.match(out, /Peers by role, files a shared symbol skips: none/);
});
