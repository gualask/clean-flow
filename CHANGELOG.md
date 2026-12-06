# Changelog

## 0.6.1 - 2026-12-06

### Changed

- `cf-clean` no longer measures the target before reading it or forces a fixed batch split: it reads the files as it judges best and, when it splits a large pass, keeps the findings in its recap as before. Its output no longer has a Context budget slot, and the map no longer has a policy column.
- `cf-clean` and `cf-cognitive` leave a test module inside a source file, such as Rust's `#[cfg(test)] mod tests`, out of the file's length.

## 0.6.0 - 2026-12-01

### Added

- New skill `cf-divergence`: it finds where the product does the same thing in different ways, between clients, platforms or code paths, and asks you for each one which behavior to keep, whether the difference is intended, or to decide later.
- `cf-divergence` reads the code, its comments, tests and history, and reads the documentation only when you say yes, then adds the divergences a document points to.
- When an indexer for the language is installed, `cf-divergence` first compares the places where peers use the code they share differently, found by a bundled script.

### Changed

- `cf-architecture` runs `cf-divergence` on the same target and shows its divergences with the question on the top of the tree; until you decide one, the proposed tree keeps each place's current behavior.

## 0.5.5 - 2026-11-29

### Changed

- `cf-architecture` no longer picks the structure itself: it presents one module divided by technical role and modules by capability for your repository, each with what it gives and its drawback, recommends one on whether the product will grow and whether the capabilities already have clear boundaries, and asks you before drawing the tree.
- After your answer, `cf-architecture` recommends layers or vertical slices inside each module and asks whether to keep them.
- `cf-architecture` keeps a component several modules share as one instance, such as a connection pool or a bus, in the shared code with a contract of its own that each module adapts.

### Fixed

- `cf-architecture`'s dependency check no longer reports a file as unassigned when its code is assigned element by element.

### Removed

- `cf-architecture` no longer runs a bundled script that counted the files touched by the commits that added a variant.

## 0.5.4 - 2026-11-26

### Changed

- `cf-architecture` checks the tree against the code's dependencies only when it designs the structure, no longer for a feature handed over from `cf-brainstorm` or a finding routed from another skill.
- When no indexer for the language is installed, `cf-architecture` names it and asks whether to run it; on a yes it takes the command from the indexer's documentation and prefers a way that installs nothing.

## 0.5.3 - 2026-11-25

### Added

- `cf-architecture` chooses the form from a catalog of recognized forms (layered, ports and adapters, modular monolith, vertical slices, plugins, pipeline): for each form it compares, it lists the conditions that form needs and whether the code meets them; when two forms tie, it names the written rule that decides, or asks you.
- `cf-architecture` checks the proposed tree against the code's dependencies with a bundled script when an indexer for the language is installed (`rust-analyzer scip`, `scip-typescript`, `scip-go`, …): it reports cycles, uses against the direction and the elements to move, and says so when the tree is not checked.
- `cf-architecture` answers a finding routed from `cf-clean`, `cf-placement` or `cf-cognitive` where it points, keeping the repository's form.

### Changed

- `cf-architecture` puts inside a module only the layers its code needs, named from one convention, and keeps an operation that composes modules in the module that owns it.

## 0.5.2 - 2026-11-14

### Changed

- `cf-clean` leaves test files out of its checks unless you name them or ask to check tests; it still searches them for references to what the change removed.
- `cf-cognitive` applies its thresholds to a test file only when you ask, and leaves a file alone when no function in it is nested too deep or too long: it reports the measures and stops.
- `cf-deadcode` runs the project's dead-code tool, or the standard one for its language, also in the mode that leaves tests out, so it reports code only tests reach; when you name files it checks only the names those files send or receive.

### Fixed

- `cf-clean` and `cf-cognitive` use the same function-length signal.

## 0.5.1 - 2026-11-09

### Added

- `cf-architecture` checks a proposed tree before you approve it, when you ask: it looks in entry points and adapters for rules left without an owner and drops new directories nothing justifies.

### Changed

- `cf-architecture` lists what the structure has to serve, compares the form the code has with at least two others, each with a drawback, and proposes the target tree of the form that wins.
- `cf-architecture` proposes a layer, a split into modules, an application service, a port or a separate package only when the repository shows the condition that calls for it.

## 0.5.0 - 2026-11-08

### Added

- Cflow installs as the `cflow` plugin from the `clean-flow` marketplace, in Claude Code and Codex; a release reaches you when it changes the plugin version, and a tag pins one release.
- `cflow-skills migrate` moves an installation made by the old installer onto the Codex plugin, removing only the skills that installer wrote and the friction logger.
- `cf-architecture` assesses a repository or subsystem, proposes a target tree, checks the code against the structure the repository states, and records a structural change you take up as an approved spec.
- `cf-mr-wolf` takes requests to fix a defect, first checking whether the same cause shows up elsewhere in the repository.
- `cf-test` reports duplicated setup, nondeterministic tests, and cases repeated across layers.
- `cf-docs` reorganizes docs after you confirm the target tree, and follows the rules of CHANGELOG, AGENTS.md and CLAUDE.md files.

### Changed

- `cf-review` is now `cf-clean`: it checks pending work, commits, a path, or the whole repository against every Cflow skill and routes each finding; on the whole repository it sweeps one area per run. It no longer looks for bugs.
- `cf-split` and `cf-cohesion` are merged into `cf-placement`, which splits an oversized file into nearby files or regroups scattered related files into one folder.
- `cf-todo` is merged into `cf-docs`, which keeps the todo file of next steps and open questions.
- `cf-cognitive` measures nesting and length before judging, refactors inside the file, and claims behavior is preserved only when the tests pass.
- `cf-scenario` opens with a decision on the named change and traces it to the result a user sees when a doc or spec states the behavior it alters.
- `cf-mr-wolf` investigates and asks when a request does not name what should change, and hands a request that does to the skill that owns it.
- `cf-brainstorm` opens when you ask to brainstorm or explore an idea, writes the draft only once the design is settled, and hands ownership decisions to `cf-architecture`.
- `cf-clean` and `cf-test` run every pass themselves, splitting a large target into batches, instead of delegating to subagents.
- `cf-deadcode` reports only the boundary names missing a sender or a receiver.
- Skill descriptions say only when to use each skill, so a skill opens on fewer unrelated requests.

### Removed

- `cflow-skills install` and `remove`: install the plugin instead.
- `cf-start`: ask the agent to implement an approved spec directly.
- The optional friction logger.

## 0.4.4 and earlier

- Public skills: `cf-start` (refactor controller: assessment, target shape, planning, execution, review, resume), `cf-mr-wolf` (gate for changes nobody has decided yet), `cf-scenario` (decides a named change against the scenarios it touches), `cf-cognitive`, `cf-split`, `cf-cohesion` (local cleanup), `cf-review` (read-only review of pending work or a history range), `cf-test`, `cf-docs`, `cf-todo`, explicit-only `cf-brainstorm` (design specs), `cf-deadcode` (producer/consumer table for names crossing boundaries as strings).
- Navigation cost as the shared cleanup objective, with hard triggers on file length and directory population.
- Shared references and scripts authored once in `skills/_shared` and vendored at install; materialized installation into `.agents/skills`; self-ignoring `.cflow/`; optional friction logger outside repositories.
- Token reporting with per-flow context stacks checked against the runtime contracts.
- Removed along the way: `cf-clarify`, `cf-trace`, an earlier `cf-architecture`, `cf-simplify`, the packaged de-risk agent, and support for legacy `.codex/skills` installations.

Detailed history: `git log -- CHANGELOG.md`.
