# Blood phonetics engine

Blood 0.0.27. From app run `npm run build:cli` for checks, VM and native tests, the portable CLI and WASM. See [command semantics](../cli/README.md) and the [corpus manifest](../corpus/manifest.json).

- index.blood parses CMUdict into spelling and stressed-tail indexes. query.blood handles phrase composition, distance and analysis. main.blood shares reply formatting with wasm.blood.
- phonetics.blood provides the typed in-memory Lexicon API for single-word exact and near searches. Other modes remain reserved. Definitions and word-map edges await lexical data.
- The WASM query export accepts dictionary bytes, input bytes, mode (0 exact, 1 near, 2 syllables, 3 analysis), limit and output bytes. Each buffer is a pointer and length. Returns JSON byte length or -1 invalid input, -2 empty corpus, -3 unknown term, -4 insufficient space. See cli/test.mjs for allocation and calling convention.
- Indexes are rebuilt on each invocation. Before editor integration retain the index across calls, benchmark cold and warm performance, and keep work off the typing thread.
