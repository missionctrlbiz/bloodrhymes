# Engineering review and release gates

## Decision

Build the phonetic engine, corpus tooling and CLI in Blood first. Keep a 100% Blood build as an experiment until all target gates pass. The [language repository](https://github.com/anomalyco/blood) describes pre-alpha compatibility breaks, ownership checker gaps and experimental Windows support. Its production warning specifically addresses unaudited cryptography and TLS. Use established host networking and OS credential stores. Never put keys in songs, logs, browser bundles or exported settings.

[Bgrep, bfd and bjq](https://github.com/anomalyco/blood/tree/main/apps) offer examples of searching, file handling and structured CLI output. [Bloodshot](https://github.com/anomalyco/bloodshot) demonstrates a large creative application with rendering, audio and pinned tooling. Deterministic film rendering does not establish responsive multilingual editing, accessible controls or glitch-free loop playback. No comparable shipping Blood lyric editor was verified. Treat UI, audio and WASM packages as candidates until measured.

| Boundary | Qualification test | Recovery |
| --- | --- | --- |
| Engine | Same pinned corpus, alternate pronunciations, Unicode, malformed rows and deterministic top results through CLI and browser | Ship last passing native engine with a versioned JSON-lines interface. Maintain a small TypeScript reference lookup against exported index fixtures. Label unsupported analyses. |
| Desktop | Blood UI trial on Windows, macOS and Linux with IME composition, mixed RTL and LTR text, grapheme deletion, clipboard, screen readers, long documents and undo during async analysis | Keep C# preview available on Windows. Use Qt 6 native widgets with a thin C++ adapter if editing fails. Review distribution obligations before adoption. No Electron. |
| Browser | Load compiled module in an offline worker, check allocation limits, cancellation and parity | TypeScript worker and cached indexes. Keep editor and export independent of analysis. |
| Audio | Measure loop boundary error, drift, seek latency, device changes and underruns while indexing | Use a host audio library such as miniaudio on desktop and Web Audio on web. Drive highlighting from the audio clock. |
| Library | Crash during save, interrupted migration, corrupted index, disconnected drive, restore on another OS | UTF-8 lyrics plus versioned JSON metadata and relative media paths. Atomic replacement, previous revision, rebuildable SQLite index. Migrate copies and retain originals. |

Keep engine requests independent of UI state. Include contract version, request ID, revision, locale, profile and constraints. Return ranked spans with explicit offsets, pronunciation sources, reasons and coverage. Drop stale revisions. Never block editing on analysis. Back up browser storage explicitly and test restore. A self-hosted site serves static assets only by default. Keep remote inference optional and disclose the destination and exact payload. Treat offline lyrics and optional cloud submissions separately.

Pin compiler artifact, checksum, dependencies, corpus revision and schema per release. Run upgrades in a separate lane against golden outputs and performance baselines. On regression reduce to a synthetic fixture, record OS, versions, command, expected and actual output, check duplicates and report reproducible compiler or library failures to [Anomaly](https://github.com/anomalyco/blood/issues). Keep private material out of repros. Extract reusable packages only after API and licensing review.

## AI Music Studio feature inventory

At revision 92a05de, [lyrics.ts](https://github.com/pierrecinema/ai-music-studio/blob/92a05deb66d7e440a629abd658fdb912687fc775/apps/desktop/src/renderer/src/lib/lyrics.ts) implements section detection and automatic structure. [transport.ts](https://github.com/pierrecinema/ai-music-studio/blob/92a05deb66d7e440a629abd658fdb912687fc775/apps/desktop/src/renderer/src/audio/transport.ts) covers stop destinations, punch ranges, zoom and playhead following. Adopt a simple “return to rehearsal start” preference and suspend automatic scrolling while the writer edits another section.

Based on the [upstream feature table and screenshots](https://github.com/pierrecinema/ai-music-studio#what-is-in-the-app) and [manual](https://github.com/pierrecinema/ai-music-studio/blob/main/docs/MANUAL.md). This is a product comparison, not a runtime benchmark. Keep an independent MIT implementation. Do not transplant GPL-3.0 source, assets or model weights.

| Reference area | BloodRhymes adaptation | Scope |
| --- | --- | --- |
| Create Music, section buttons, automatic structure, AI lyrics | Editable section templates, paste and detect boundaries, review suggested structure, compare drafts and analyse every accepted or generated line | Write |
| Simple, Studio and Loops modes | Progressive controls, prompt, reference, instrumental or vocal choice, optional 1–16 bar beat requests, fit to section, preview before attaching | Optional |
| Waveform queue, seeds, takes and previews | Keep input settings, source, duration and tempo per take. Cancel, retry, favourite, compare level-matched previews. Never auto-spend on variations | Perform |
| Library, local folders, sample and stem tabs | Search beats, loops, scratch takes and songs by title, tag, source, prompt or BPM range. Relink files, favourites, recent and drag to section | Core |
| Studio timeline, transport, auto sync | Waveform strip, markers, snap, beat-one offset, meter, metronome, count-in, tempo changes, selected-bar loops, timed follow and manual corrections | Core |
| Vocal editor, singers and cloning | Record guide, attach syllable timing and delivery notes, audition an authorized voice where supported. Keep rehearsal available without models | Optional |
| AI musicians, composer, chord tools | Style, mood, groove and chord notes for a beat brief. Import backing tracks. Leave virtual instruments and piano roll outside | Later |
| Stem separation and audio to MIDI | Accept supplied backing or vocal stems for rehearsal. Consider key, chord and onset hints with confidence. Delegate separation and transcription to external tools | Handoff |
| Mixer, mastering, reference and album tools | Beat and guide volume, mute, A/B and album draft sequence only. Export original files, cues and notes. Leave effects, VSTs, routing, automation and mastering outside | Handoff |
| Chat and agent control | Scoped actions for selected lyrics, explain changes, preview diffs, undo, local endpoint or user key, later MCP grants | Optional |
| Setup, hardware, model management | Offline first run, explicit downloads, disk and memory estimates, checksum, version, license, remove and repair. Keep model runtimes out of base install | Later |
| Settings, updates, formats | Locales, themes, shortcut remapping, device test, buffer and latency calibration, manual updates, codec capability labels | Progressive |
| Planned karaoke, video and cloud rendering | Prioritize timed text and rehearsal view. Keep video composition and remote rendering outside the editor | Export |

## Downloadable components

- [CMUdict](https://github.com/cmusphinx/cmudict) supplies US English pronunciations under its own permissive terms. Preserve notices. [cmu-pronouncing-dictionary](https://github.com/words/cmu-pronouncing-dictionary) is an MIT JavaScript packaging candidate for parity tests. Compare revisions before relying on it.
- [Double Metaphone](https://github.com/words/double-metaphone) is an MIT fuzzy spelling aid. Never classify rhymes from its codes alone. [Open English WordNet](https://github.com/globalwordnet/english-wordnet) provides senses and relations under CC BY 4.0. Keep meanings separate from pronunciation.
- Accept UTF-8 text word lists, CSV or TSV pronunciations and JSON packs with locale, phoneme alphabet, source, revision, license and checksum. Preview conflicts and malformed rows. Plain words remain searchable without invented pronunciations. Allow disable, uninstall and local overrides.
- [whisper.cpp](https://github.com/ggml-org/whisper.cpp) is an MIT transcription runtime to evaluate for scratch recordings. [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) is an Apache-2.0 speech candidate for spoken readback. Neither promises sung cadence. Check runtime, voices, weights and dependencies separately. Defer “NeuTT Mini” until its exact repository and terms are identified.

## Public evaluation

Publish scripts, fixtures, hardware, compiler versions, memory, package sizes, cold and warm p50/p95 and error rates. Initial targets are cold launch under 500 ms, exact under 5 ms, near under 20 ms, suggestions under 30 ms, verse under 50 ms and idle memory under 100 MB excluding optional models. These are goals. Compare Blood and TypeScript on identical data with parity first. Separately time writers finding a useful rhyme, correcting pronunciation, looping four bars and recovering a draft in BloodRhymes, RhymeZone plus a player and AI Music Studio. Record steps, context switches, top-five usefulness by language and offline availability. Publish limitations and failures alongside wins.


