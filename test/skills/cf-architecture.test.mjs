import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { SKILLS_ROOT } from "../support/skill-contract-helpers.mjs";

const skillDir = path.join(SKILLS_ROOT, "cf-architecture");
const read = (file) => fs.readFile(path.join(skillDir, file), "utf8");

test("architecture asks the user for the top of the tree, with a recommendation on two grounds", async () => {
  const contract = await read("SKILL.md");
  const forms = await read("references/forms.md");

  // Fixed facts in each form's condition flipped the form between runs: no source gives a size or a history criterion,
  // so the top is one of two partitions, chosen by the user; hexagonal, onion and clean are layers inside it.
  assert.match(contract, /Read \[references\/forms\.md\]\(references\/forms\.md\): the two partitions the top of a tree can take, the two shapes inside them/);
  for (const entry of ["One module", "Modules by capability", "Layers", "Vertical slices", "Plugins", "Pipeline"]) {
    assert.match(forms, new RegExp(`^## ${entry}$`, "m"));
  }
  assert.match(forms, /- \*\*Inward when\*\*: the business logic must run unchanged under more than one driver or technology, or tests must replace a system the logic uses\./);
  assert.match(forms, /sits in the module that owns it, named for what it does for the user; no module uses it/);
  // Placed as a last module, or with a kernel of module types, the shared IRC pool decided the recommendation.
  assert.match(forms, /A component the modules must share as one instance \(a connection pool, a bus\) sits in the second group, with a contract in its own terms that names no module's type/);

  // The structure the repository describes was taken as the choice made.
  assert.match(contract, /is the user's choice\. Do not choose, and do not take the structure the repository has or describes as the choice made/);
  // Modules presented unchecked hid the types they split; checked first, the drawback named them.
  assert.match(contract, /before presenting them, read \[references\/dependency-check\.md\]\(references\/dependency-check\.md\) and check them as it checks a tree/);
  assert.match(contract, /Then recommend one, on two grounds only\. Whether the product will grow/);
  // Without this sentence, the work of moving code became the drawback and the recommendation's default.
  assert.match(contract, /How much code moves, how long the migration takes and how much of the current structure survives are not grounds\. Ask the user; draw the target tree after the answer\./);
  assert.match(contract, /## Inside\n\nAfter the answer, give the one module, or each module, one of the two shapes/);
  assert.match(contract, /draw the tree with the shape you recommend for it, say why, name the other, and ask whether to keep it/i);
});

test("architecture takes the divergences from cf-divergence, asks them with the top and keeps them out of the recommendation", async () => {
  const contract = await read("SKILL.md");

  // On one repository its own search found 1 of 4 oracle divergences, handed to cf-divergence 3 of 4; on a second, 4 of 4
  // both ways; no subagent either way.
  // Run in a subagent 2 times in 2 on the integrated pack, it indexed and read the code again: 48-57 calls against 23-30.
  assert.match(contract, /Then run the `cf-divergence` skill in this conversation, not in a subagent, on the same target and take its entries as they are; ask them with the question on the top\. They are no ground for the recommendation\./);
  // Drivers decided a divergence for the user ("not to be unified") before its entry asked it.
  assert.match(contract, /Where the product does the same thing in different ways, name the places and leave the decision to its entry under `Divergences`\./);
  assert.match(contract, /when every place gives the same answer, name where it should be made once\./);
  // A tree drawn after the answer gave one client the other's behavior while the divergence was still open.
  assert.match(contract, /Where the tree makes a divergence's decision once, it gives it the behavior the user chose, or today's behavior of each place while the user has not chosen\./);
  // Taken "as they are", the entries reached the slot cut down in 2 runs of 3: one question for all of them, or one line each.
  assert.match(contract, /- \*\*Divergences\*\*: with the top of the tree, the entries `cf-divergence` returns, each whole: Today, Options, Removes, For the user and its Question; or its line saying there is none/);
});

test("architecture checks the target tree with the bundled script where an indexer runs", async () => {
  // Read only for a tree drawn after the answer on the top: a feature handoff and a routed finding, given the same trigger and
  // slot for every tree, read it and ran the script without changing a decision; bound to the flow, they did neither.
  const skill = await read("SKILL.md");
  assert.match(skill, /Before presenting a tree drawn after the answer on the top of the tree, read \[references\/dependency-check\.md\]\(references\/dependency-check\.md\): it checks the tree's dependencies against a SCIP index with the bundled script\./);
  assert.match(skill, /for a tree drawn after the answer on the top, also the last output of `scripts\/tree-check\.mjs`, or the line saying the dependencies are not checked\./);
  const contract = await read("references/dependency-check.md");

  // Trees declared "without cycles" were never checked, and most element moves were missed;
  // with the check, the moves found rose and real cycles surfaced.
  assert.match(contract, /run the bundled `scripts\/tree-check\.mjs`, resolved from the active skill root/);
  assert.match(contract, /when one element causes a use, move that element, not its file/);
  // A type two modules used stopped the correction; split by its methods, it became a named drawback.
  assert.match(contract, /that the type must be split is a drawback of the tree, named with its `file:line`, not a reason to stop correcting/);
  // An unnamed port line once silenced the check for types that were no port.
  assert.match(contract, /declare it with a `port` line that names the port instead; every port the script lists appears in the tree under that name/);
  assert.match(contract, /When no indexer runs, say under the tree that its dependencies are not checked, name the indexer that would check them, and ask the user whether to run it\./);
  // Asked to install, the model took a moved module path from memory; sent to the indexer's documentation, it ran the right one first.
  assert.match(contract, /take the command from the indexer's own documentation, searched online, not from memory; prefer a form that runs it without installing it, and when it installs, say where before running it\./);
  await fs.access(path.join(skillDir, "scripts", "tree-check.mjs"));
});

test("architecture keeps the top and shape for a feature handoff and for a finding routed from another skill", async () => {
  const contract = await read("SKILL.md");

  assert.match(contract, /## Feature Handoff\n\nWhen `cf-brainstorm` hands over its draft/);
  // A one-line finding from cf-clean reopened the structure; the section answers only the finding.
  assert.match(contract, /## Routed Finding\n\nWhen the request carries a finding another skill routed here/);
  assert.match(contract, /the repository's top and shape stay: `Drivers`, `Top of the tree` and `Inside` do not apply\. Decide only where the code the finding names belongs/);
  assert.match(contract, /omitted for a feature handoff or a routed finding\./);
  // Without an indexer, routed findings reached the same decisions by reading, in less time: the check stays out of the section.
  const routed = contract.slice(contract.indexOf("## Routed Finding"), contract.indexOf("## Artifacts"));
  assert.doesNotMatch(routed, /tree-check|indexer/);
});
