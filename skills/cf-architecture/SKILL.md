---
name: cf-architecture
description: "Assess and propose repository or subsystem architecture. Use when the user asks to evaluate or design its structure, including exploration without a known problem."
---
Propose the cleanest practical architecture for this repository: what sits at the top of its tree and the shape inside, then the target tree they give.

Produce these in order, each from the one before, reading the code, tests, docs, dependencies and history.

## Drivers

List what the structure has to serve: what is hard to get right here, the invariants the system must guarantee, the state, the external systems, and what changes in it. In that list:

- The kinds of client that invoke the system's operations, and each entry point (controller, command, handler) that must keep more than one persistent store consistent.
- Ownership: who decides what, and whether the same decision is made in more than one place; when every place gives the same answer, name where it should be made once.
- For each dimension the code varies along (platform or build target, provider, storage, configuration, or an analogous one), name its variants and every place that decides among them, in code, build conditions and UI, and where the choice among them should be made once.
- Where the product does the same thing in different ways, name the places and leave the decision to its entry under `Divergences`.
- Where the repository states its structure (an architecture doc, dependency rules, a layering), check the code against it: every import or call that crosses a stated boundary the wrong way is a finding, and so is every cycle between modules; name each with its `file:line`.

## Top of the tree

Read [references/forms.md](references/forms.md): the two partitions the top of a tree can take, the two shapes inside them, and what nests in them.

Whether the top of the tree is one module divided by technical role or modules by capability is the user's choice. Do not choose, and do not take the structure the repository has or describes as the choice made: what its documents say enters the recommendation. Present both for this repository, each with what it gives and its drawback here, shown by a `file:line` or a commit:

- one module: the layers its code needs, and what a change to one capability touches in them;
- modules by capability: the modules, the code each takes today, what more than one module uses, the ports they add, the types they split, and the entry points, business logic or persistence of a capability that its module does not hold.

Modules named for a capability can cut across how the code runs: before presenting them, read [references/dependency-check.md](references/dependency-check.md) and check them as it checks a tree, correcting them as it says. Cite the script's last output in full; the ports are the ones it lists.

Then recommend one, on two grounds only. Whether the product will grow: the user knows it; cite what the repository's plans say, or that they say nothing, and give the recommendation for each answer. Whether the capabilities already have clear perimeters: the check shows it, by the ports the modules add, the types they split and the code a module does not hold. How much code moves, how long the migration takes and how much of the current structure survives are not grounds. Ask the user; draw the target tree after the answer.

Then run the `cf-divergence` skill in this conversation, not in a subagent, on the same target and take its entries as they are; ask them with the question on the top. They are no ground for the recommendation.

## Inside

After the answer, give the one module, or each module, one of the two shapes in `references/forms.md`: layers, or vertical slices. Draw the tree with the shape you recommend for it, say why, name the other, and ask whether to keep it. With layers, take the direction `references/forms.md` gives for this code.

## Boundaries

For the tree the answers give, check these splits in order. A split enters the tree, or stays in it, only when its condition holds in this repository, shown by a `file:line`, a commit or a stated requirement; otherwise skip it and go on.

1. Entry points and business logic: always; in a vertical slice, inside the slice.
2. Business logic and persistence or external systems: when the code has either.
3. A thin application service, which depends on the capabilities it composes and which none of them uses, placed as `references/forms.md` places it for the tree: when a second kind of client invokes the same operations, or an entry point must keep more than one persistent store consistent.
4. Ports and adapters: only to separate variants the code already implements in separate modules, or to keep the direction of the layers or of the modules where inner code would otherwise name outer code.
5. Separate crates, packages or deployables: only for a defect, a stated requirement or a cost that recurs in the history. Build or packaging convenience is none of these.

Any other boundary names the change it isolates or the problem it solves: a defect, a stated requirement or a cost that recurs in the history, each shown by a `file:line` or a commit. A boundary with neither does not enter the tree.

A state or policy belongs to the capability when any kind of client invoking the operation would need it (lifecycle, cancellation, result acceptance, cache, workflow rules, or an analogous one); to an adapter only when it exists because of one environment or presentation session. Judge the decision, not the framework mechanism implementing it or where it runs. Do not draw the tree while a state or policy that belongs to a capability remains assigned to an adapter.

## Target tree

Present one target tree in the conversation, in the shape of the entries in `references/forms.md` for the top chosen and the shape inside; where it has layers, their names come from one convention, named. Where the tree makes a divergence's decision once, it gives it the behavior the user chose, or today's behavior of each place while the user has not chosen.

Before presenting a tree drawn after the answer on the top of the tree, read [references/dependency-check.md](references/dependency-check.md): it checks the tree's dependencies against a SCIP index with the bundled script.

When the user asks to check the tree before approving it, read [references/owner-check.md](references/owner-check.md); that request does not start the spec.

## Feature Handoff

When `cf-brainstorm` hands over its draft, its product decisions are settled: do not reopen them. The repository's top and shape stay: `Drivers`, `Top of the tree` and `Inside` do not apply. Decide ownership only for what the feature adds or changes, with the rules in `Boundaries` and the entries of [references/forms.md](references/forms.md) for the top and shape the code has, as the target tree of the touched modules. Stay in the modules the feature touches; name a problem outside them in one line, outside the tree. When the tree needs a capability that no dependency in the project's manifests provides, do not pick a library from memory: name the capability with the tree and ask the user whether to search online for current candidates; until they choose, it stays an open question in the draft. Present the tree in the conversation; on the user's reply, read [references/spec.md](references/spec.md).

## Routed Finding

When the request carries a finding another skill routed here (a dependency against the declared direction, a state or policy held by an adapter, files that would become a new package or module, code to move into another module), the repository's top and shape stay: `Drivers`, `Top of the tree` and `Inside` do not apply. Decide only where the code the finding names belongs, with the rules in `Boundaries`, and stay in the modules the finding touches; name a problem outside them in one line. Return the finding, where its code goes with the `file:line` that proves it, and the elements that move.

## Artifacts

- Owns `.cflow/specs/draft.md` for the architecture being designed or the feature handed over, and promotes it to the approved spec.

When the user replies to a tree that changes the structure, read [references/spec.md](references/spec.md): it holds how that tree becomes an approved spec.

## Output Format

Return only:

- **Drivers**: the list above, with the `file:line` of each; omitted for a feature handoff or a routed finding.
- **Top of the tree**: the two alternatives for this repository, each with what it gives, its drawback here and the evidence; the script's last output on the modules in full, or the line saying they are not checked; the recommendation on its two grounds; the question; omitted for a feature handoff or a routed finding.
- **Divergences**: with the top of the tree, the entries `cf-divergence` returns, each whole: Today, Options, Removes, For the user and its Question; or its line saying there is none; omitted for a feature handoff or a routed finding.
- **Target tree**: once the top is chosen, one tree, with the shape inside it, its reason, the other shape and the question; under each directory, what it owns, the change it isolates or the problem it solves, and the `file:line` that proves it; then the elements the tree moves out of their current file; for a tree drawn after the answer on the top, also the last output of `scripts/tree-check.mjs`, or the line saying the dependencies are not checked.
- **Unchanged**: the existing boundaries whose condition in `Boundaries` holds, with the same evidence.
