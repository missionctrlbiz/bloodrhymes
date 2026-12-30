# BloodRhymes developer roadmap

MissionCTRL’s free, community-maintained MIT flagship is for rappers, songwriters, independent performers, poets and anyone revising a generated draft. The first complete journey is to bring a beat, write or paste a verse, understand its rhymes, loop the difficult bars, revise and reopen offline. The Windows preview currently supports one draft, counts and text export. The [Windows v0.0 proof](00-platform-proof.md) passed its isolated checks. The integrated product milestones remain planned.

## v0.0 — Prove the platform

Use the [engineering review](engineering-review.md) to qualify Blood separately for each target. Prove native execution, a browser lookup, multilingual editing, audio timing and recovery after a forced exit. Keep the previous working build available. No account, telemetry or MissionCTRL storage of artists’ work. Test the core journey with outbound networking blocked.

## v0.1 — Foundation

[Windows and browser results](03-foundation.md) cover the implementation criteria below.

Implement the dependency-light Blood engine, pinned CMUdict loader, and native `bloodrhymes` CLI. Ship `rhyme`, `syllables`, and `analyze` for the pronunciation corpus. Reserve `map` and `search-kb` with explicit unavailable states until they have data providers. Define exact and near matching, phrase composition, vowel-nucleus counts, and stress vectors.

Acceptance requires alternate-pronunciation fixtures, invalid-row diagnostics, deterministic rankings, exact-group and phrase tests, and property tests for normalization idempotence, syllable counts matching stress length, and each exact-group member sharing the same tail. Exercise CLI help, missing terms, and machine-readable output. Build the shared engine for native and smoke-test the same contract on WASM.

### First implementation slice

Pin the Blood compiler version and a CMUdict revision. Add a small loader fixture with a comment, a base entry, an alternate, and an invalid row. Write the Blood loader test first. Make it pass by preserving both pronunciations under one normalized key, deriving each stress vector and count, and reporting the invalid row by line number. Then build the exact-rhyme index over the same loaded data.

## v0.2 — Write and rehearse

The [Windows studio](../apps/desktop/README.md) uses the Blood library in a WPF host. A separate Blood editor window passed an open and close test. Desktop checks cover background queries, accepted suggestions and undo, linked text with cue isolation, save/reload, BPM detection on an impulse fixture, 20 sample-aligned loops and editing while a silent WAV plays. Actual acoustic latency, Bluetooth and multilingual IME behavior still require evaluation.

Build one native writing session. Start blank, paste lyrics or import a draft and beat, including files exported from Suno. Name, fold and reorder sections. Restore tabs, caret, per-draft undo, snapshots and autosave. Add focus mode, split drafts, library search, shortcuts and a command palette progressively. Build a distinct writing surface without VS Code dependencies.

Keep a compact beat player in the pad across Write, Explore and Perform. Queue alternate beats and assign them to sections. Show elapsed and remaining time. Tap section starts, adjust ends, select bars or free time, count in and repeat. Estimate BPM with tap tempo, downbeat and meter corrections. Store start and end times per recording and section occurrence so repeated hooks can share text at different times.

Pass when edits leave playback running, four bars loop for 20 repeats without cumulative drift, seeking follows the right section and reopening restores cues. Changing beats preserves separate mappings. Relink missing files without losing words. Measure device latency and allow an offset.

## v0.3 — Explore and learn

Start with “Rhymes with…”, “Fits this line” and “Why?”. Use the preceding ending or pin a selection, phrase or family. Offer off, manual and automatic suggestions inline or in a list. Dismiss without inserting. Advanced controls cover strictness, stress, syllables, phrases, meaning, repetition, personal vocabulary and beat space.

Distinguish exact, slant, internal, multisyllabic, compound, vowel, consonant, visual and performed relationships. Track sound, position and spelling separately. Label families with letters and accessible colours. Toggle stress, syllable counts, bar and breath markers, density and repetition. Explain matched sounds, context and uncertainty. Keep definitions, idioms, synonyms and a navigable word map beside the draft. Test whether new writers can find a rhyme, loop a line and turn hints off unaided.

## v0.4 — Artist library and languages

Index chosen discography, notes, drafts, stories, tags, vocabulary, influences and delivery preferences locally. Show sources and allow corrections, exclusions and deletion. Search previous lines, recurring pairs and abandoned ideas offline. Prefer explicit song choices over artist defaults, then installation dictionaries. Isolate artists. Apply sound and rhythm constraints before ranking by narrative, genre, tags, vocabulary and novelty. Enter or record a pronunciation and choose its scope.

Separate interface locale, lyric language per span, pronunciation profile and musical style. Design for translated messages, plural rules, locale fallback, bidirectional layout, Unicode selection and screen readers from the first screen. Test English and French interfaces, mixed Nigerian English, Pidgin and French lines, diacritics and RTL input. Publish coverage by pack. Invite native reviewers for Yoruba, Igbo, Hausa and additional languages. Offer community guides for UK drill, Nigerian styles, French love songs and other traditions. Never infer accent or genre from locale.

## v0.5 — Cross-platform studio

Qualify Windows, macOS and Linux separately. Ship a self-hostable static offline web app, then mobile capture with touch lookup and a bottom sheet. Use library, lyric canvas and inspector on wide screens. Preserve focus and playback on narrow screens. Test dark and light themes, reduced motion, keyboard navigation, accessible labels, offline reopening and portable backup round trips. Retain the desktop screenshot check in an inactive window. Add declarative themes before executable plugins.

## v0.6 — Perform and export

Follow synchronized lines in a large rehearsal view. Support manual timing, optional scratch takes, playback comparison and timing corrections. Export plain text, LRC, SRT, a cue sheet with BPM and section ranges, and a portable project with selected audio. Verify repeated hooks and Unicode on reimport. Send production work to a DAW through export.

## v0.7 — Optional assistance

Give separate switches for clichés, repetition, vocabulary, metaphors, questions, selected rewrites, bar completion and whole verses. Work without a model by default. Offer local models and user-configured supported cloud APIs. Show exactly which excerpts leave the device and any known cost before sending. Never assume a consumer subscription grants API access.

Place generated text in an editable alternate draft with the same rhyme, scheme, cadence and syllable analysis. Compare, regenerate a selection, accept individual edits or restore the original. Pin words and delivery notes. For optional prompt-based beats, effects or sung demos, expose supported controls only, keep the original lyric sheet authoritative and flag timing or text deviations for review. Never promise exact delivery. Import files when no supported integration exists. Voice models require permission and remain secondary.

## v0.8 — Community tools

Document versioned packs for dictionaries, pronunciation, style guides, translation, analysis, themes and export. Add optional local MCP server and client with separately scoped tools. Default to public dictionary access only when enabled. Require explicit grants for private sources, external calls and writes. Test revocation. Publish contribution templates, attribution checks and minimal upstream reproductions.

## v1.0 — Launch

Publish reproducible builds, self-host instructions, accessibility and recovery results, performance data and known limitations. Verify no silent network traffic or data collection. After release create a 60-second Bloodshot 3D walkthrough of Write, Explore, Perform and export using a demonstration project. Multitrack arranging, mixing, mastering, plugin hosting and a DAW assistant remain outside this release.




