# BloodRhymes 0.10.0 · command line

Extract the entire ZIP. Keep the `corpus` directory beside `bloodrhymes.exe`. In PowerShell, run these from the extracted folder:

```powershell
.\bloodrhymes.exe --help
.\bloodrhymes.exe rhyme night --limit 8
.\bloodrhymes.exe rhyme telemetry --mode multi --why
.\bloodrhymes.exe rhyme echo --mode compound --why
.\bloodrhymes.exe rhyme love --mode visual --why
.\bloodrhymes.exe fits memory --target-syllables 3 --meaning music --vocab symphony
.\bloodrhymes.exe map echo --limit 16
.\bloodrhymes.exe define "break of day"
.\bloodrhymes.exe syllables read
.\bloodrhymes.exe analyze "Day light! / |`nGood night |" --json
```

## Corpora & overrides

The default pronunciation dictionary is US English CMUdict (`corpus/cmudict.dict`), paired with the offline Princeton WordNet 3.1 lexical graph (`corpus/wordnet.tsv`).
- Override paths via `--dict FILE`, `--lexicon FILE`, `--overrides FILE`, or environment variables `BLOODRHYMES_DICT`, `BLOODRHYMES_LEXICON`, and `BLOODRHYMES_OVERRIDES`.
- Custom overrides use CMUdict line syntax (`akobo AA0 K OW1 B OW0`) and take priority over base entries.
- Invalid base rows are skipped with line numbers on `stderr`. Missing terms, unavailable corpora, invalid options, and the reserved `search-kb` command (scheduled for v0.10.0 Artist Library) exit with status `2`.

## Relationship modes & contextual controls

- `--mode`: `exact`, `near` / `slant`, `multi` (multisyllabic), `compound` (2-word phrase rhymes), `vowel` (`assonance`), `consonant` (`consonance`), `visual` (eye rhymes with distinct pronunciation), `performed` (vocal delivery bends), `all`, or `fits` ("Fits this line").
- Contextual filters: `--strictness 1..3`, `--min-syllables N`, `--max-syllables N`, `--target-syllables N` (beat-space budget), `--stress PATTERN`, `--phrases` / `--no-phrases`, `--meaning WORD`, `--prefix TEXT`, `--avoid W1,W2`, and `--vocab W1,W2`.
- Pass `--why` for plain-language explanations of matched sounds, context fit, and pronunciation uncertainty, or `--json` for structured output.
- `map <term> [--sense ID] [--limit N]` returns all known pronunciations, senses by part of speech, multiword idioms, and deduplicated 1-hop word-map edges (`exact`, `compound`, `slant`, `synonym`, `antonym`, `family`, `idiom`, `related`).
- `analyze` tracks line rhyme families (`A`–`Z`), end vs internal rhyme positions, multisyllabic links, visual/performed line links, bar (`|`) and breath (`/`) markers, content-word repetitions, syllable density, and unknown words.

From source, run `npm run build:cli` then `npm run test:cli`. Requires Blood 0.0.27 and full LLVM. The compiled CLI runs completely offline without Node or network access.
