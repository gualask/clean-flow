import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { SKILLS_ROOT } from "../support/skill-contract-helpers.mjs";

const skillDir = path.join(SKILLS_ROOT, "cf-divergence");
const read = (file) => fs.readFile(path.join(skillDir, file), "utf8");

test("divergence reads the code first, with the bundled script and no subagent", async () => {
  const contract = await read("SKILL.md");

  // With the documentation read first, a run excluded divergences a document called intended and lost a true one (2 of 4
  // against 3 of 4); asked about at the end, the user decides.
  assert.match(contract, /Read the code, its comments and tests, and the history; leave the documentation \(README, `docs\/`, other Markdown files\) unread\./);
  // Script and no subagent: the same oracle divergences as free subagents (26 of 36 over nine runs on three repositories), with
  // 16-50 calls against up to 179.
  assert.match(contract, /run the bundled `scripts\/peer-check\.mjs` on it, resolved from the active skill root and never from the project working directory/);
  assert.match(contract, /they are places to compare, not divergences\. When no indexer runs, say so in one line and read without it\./);
  // An indexer wrote `tsconfig.json` into the repository while the index went outside it.
  assert.match(contract, /Leave the repository as you found it: when `git status` shows a file the indexer wrote, remove it\./);
  assert.match(contract, /Search and read yourself: start no subagent\./);
  await fs.access(path.join(skillDir, "scripts", "peer-check.mjs"));
});

test("divergence writes one entry per behavior, with an option for each place and the three-way question", async () => {
  const contract = await read("SKILL.md");

  // Without it every entry offered the first client's behavior or leaving it as it is, never the other place's; with it, 4 of 4.
  assert.match(contract, /- \*\*Options\*\*: one for each place: every place behaves as that place does today\. Keeping the places different is an answer to the question, not an option\./);
  assert.match(contract, /- \*\*Question\*\*: one of the options, keep the places different because the difference is intended, or decide later; every entry asks all three\./);
  assert.match(contract, /Places that differ in more than one behavior make one divergence for each behavior\./);
  assert.match(contract, /A difference the repository states as intended is a divergence too: its entry cites where it is stated\./);
  assert.match(contract, /the question is whether that place is a defect\. A defect's fix belongs to `cf-mr-wolf`\./);
});

test("documentation read on request adds entries and removes none", async () => {
  const contract = await read("SKILL.md");

  // Read on request, it marked the difference a document states as intended and added two entries, removing none (10 to 12).
  assert.match(contract, /Add an entry for each divergence a document points to that the entries miss\. Remove no entry: a difference a document states as intended keeps its entry and its question\./);
  assert.match(contract, /- \*\*Documentation\*\*: whether to read the repository's documentation too/);
});
