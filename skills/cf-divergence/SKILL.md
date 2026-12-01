---
name: cf-divergence
description: "Find where the product behaves differently for the same thing and ask the user which behavior to keep. Use when the user asks for divergences: inconsistent behavior between clients, platforms or code paths, or the product decisions the code makes in more than one place with different answers."
---
Find the divergences in this repository, or in the part the request names, and ask the user to decide each one. Read the code, its comments and tests, and the history; leave the documentation (README, `docs/`, other Markdown files) unread.

Before reading, when a SCIP indexer for the code's language runs here (`rust-analyzer scip`, `scip-typescript`, `scip-python`, or the one for that language), write an index of the code outside the repository and run the bundled `scripts/peer-check.mjs` on it, resolved from the active skill root and never from the project working directory: it lists where peers of the code use the code they share differently. Compare those places first; they are places to compare, not divergences. When no indexer runs, say so in one line and read without it. Leave the repository as you found it: when `git status` shows a file the indexer wrote, remove it.

Search and read yourself: start no subagent.

## Divergence

A divergence is the product doing the same thing in different ways. Look for:

- a decision made in more than one place, with different answers;
- an operation that kinds of client, platforms or the variants of a dimension carry out differently;
- a rule applied to part of the cases it covers: some of the writers of the same data, some of the entry points of the same operation, or an analogous part.

A difference the repository states as intended is a divergence too: its entry cites where it is stated.

A difference that changes nothing for whoever uses the product, under any option, is not a divergence.

Read each place an entry cites before writing the entry: a place another agent's search returns is a lead until you have read it.

Places that differ in more than one behavior make one divergence for each behavior. For each divergence, write an entry:

- **Today**: each place's behavior, with its `file:line`; where the repository states one of them (a doc, a test, a comment, a commit), its `file:line` or commit.
- **Options**: one for each place: every place behaves as that place does today. Keeping the places different is an answer to the question, not an option.
- **Removes**: for each option, what would leave the code; a prediction, not checked: say so.
- **For the user**: for each option, what changes for whoever uses the product.
- **Question**: one of the options, keep the places different because the difference is intended, or decide later; every entry asks all three.

When a stated behavior contradicts one of the places, say so: the question is whether that place is a defect. A defect's fix belongs to `cf-mr-wolf`.

## Documentation

When the user answers yes to the documentation question, read it and update the entries: cite where a document states a difference as intended, and where a document states a behavior one of the places does not follow. Add an entry for each divergence a document points to that the entries miss. Remove no entry: a difference a document states as intended keeps its entry and its question.

## Output Format

Return only:

- **Divergences**: one entry for each, as `Divergence` writes it, or the line saying there is none.
- **Documentation**: whether to read the repository's documentation too, to mark the differences it states as intended and the behaviors it states that a place does not follow.
