# Clean-room functional specification

## Evidence

The requester described a desktop songwriting workflow spanning verse editing, rhyme lookup, word maps, definitions, syllables, and drafts. The supplied capture contains a clean-room boundary note. The reference folder contained no screenshots. Legacy labels, controls, ranking, map navigation, and draft mechanics remain unverified. All detailed behavior below is a proposed BloodRhymes design.

## Writing and lookup

1. Open or create a local song, select a section, and write or paste lines. Autosave edits and restore the last section and caret position. Undo and redo are per draft. Allow plain-text export and restoration from a local backup.
2. Use a selection, the word under the caret, the line-ending word, or an explicitly entered phrase as the query. Keep the lyric selection and viewport while exploring in the inspector. Insert a suggestion only on explicit acceptance.
3. Choose a lookup mode and narrow results by syllable count or range, stress pattern, part of speech when available, and rhyme distance for approximate modes. Show the matched pronunciation, mode, and distance where applicable. Merge duplicate surface forms without hiding pronunciation variants. Sort deterministically and distinguish absent corpus coverage from an empty filtered result.
4. Open a definition or pronunciation without leaving the draft. Group definitions by sense and part of speech. Show every known pronunciation with its own count and stress, and allow a local pronunciation override.
5. Save a candidate to song favorites, organize sections, rename drafts, and browse recent songs. Retain text and selections after a restart. Preserve user edits on reimport or conflict by keeping both revisions.

## Lookup modes

| Mode | BloodRhymes match rule |
| --- | --- |
| Exact rhyme | Identical phones from the last stressed vowel through the ending, with a separately labeled homophone result if the whole pronunciation matches. |
| Slant or near rhyme | Non-exact rhyme tails within a configurable weighted phonetic distance. Vowel substitutions and consonant edits have explicit costs. |
| Assonance | Same vowel nucleus or vowel sequence in the compared spans. Display stress agreement separately. |
| Consonance | Same consonant sequence in the compared spans. Require at least one consonant and identify positions that match. |
| Multi-syllable and phrase rhyme | Match pronunciation tails spanning two or more syllables. The span may cross word boundaries. Compare rhythm using stress and identify exact versus approximate alignment. |
| Synonyms and antonyms | Typed relations for a selected sense. Present senses separately when a term is ambiguous. |
| Idioms | Lookup indexed multiword expressions and their definitions, with source and sense where available. |
| Word families | Follow sourced inflectional or derivational links to related forms. |
| Syllable and stress | Count vowel nuclei per known pronunciation and return ordered primary, secondary, and unstressed marks. |
| Definitions | Return sourced senses, part of speech, and provenance. |

## Word map

Start at a query term and pick a sense if it has several. Show one hop of labeled edges to synonyms, antonyms, family members, and related concepts. Click or use the keyboard to recenter on an edge target. Keep a breadcrumb and back history, deduplicate cycles, and provide a list view for keyboard and screen-reader navigation. Save the selected word or sense to song favorites without moving the map. Offer progressive expansion for dense nodes.

## Data and edge cases

- Store term keys separately from display text. Keep pronunciations as phone sequences with stress on vowels. Use a normalized term-to-pronunciations index and a rhyme-tail-to-pronunciations index.
- Keep stable term, sense, edge, and source IDs. Store provenance per imported entry. Drafts, sections, favorites, and local overrides have their own IDs and stay in the writer's library.
- Normalize case and typographic apostrophes at lookup while preserving the original lyrics. Support separately indexed hyphenated and multiword forms. Keep each pronunciation for heteronyms and regional variants.
- Return explicit missing coverage for names, slang, or unknown phrase components. A vowel-only or consonant-only case must not create a spurious match from an empty signature. A phrase with no stressed vowel has no exact rhyme tail until a policy or override supplies one.
- Handle blank queries without searching, show useful feedback on empty results, and bound expensive phrase combinations and graph expansion. Ignore stale responses when the query changes.

## Improvements the requester wants

The requester identified dated UI and requested live rhyme highlighting, controllable editor autocomplete, an Artist Knowledge Base, audio and voice preview, CLI and MCP tools, and cross-platform sync. These are design goals. Their presence or absence in the original remains unverified.
