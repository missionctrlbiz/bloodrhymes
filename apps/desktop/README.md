# BloodRhymes Studio 0.10.0 · Windows x64

Extract the whole ZIP, then open BloodRhymes.exe. The Windows app uses WPF, a native Blood pronunciation library and NAudio. No account or network is needed at runtime. Keep the application files together. The separate Blood UI trial does not save drafts and is excluded from the ZIP.

## Write

Select the song title and section name to rename them. Paste lyrics or import UTF-8 text. Use + Section, arrows and Fold to arrange the draft. Repeat linked section shares words but has its own timing. Undo is per editor during the session. Compare opens a read-only copy of a draft. Ctrl+K opens commands. Focus hides the side panels and Escape restores them.

The library, caret positions, cue maps and up to 15 snapshots per song stay in %LOCALAPPDATA%\BloodRhymes\Studio\library.json with a previous-save .bak. Ctrl+S snapshots the song. Restore snapshot makes a new song from the latest snapshot. Export saves plain text. Back up the library and original recordings separately. Audio is referenced by path. The earlier writing preview's draft is untouched and can be imported from %LOCALAPPDATA%\BloodRhymes\draft.txt.

## Explore

Choose a word in the line strip or a family chip to pin an ending. Clear the pin with ×. Leave the search empty to follow a selection or the previous line. Press Ctrl+Space to open suggestions, use arrows to move, Enter or Tab to insert and Escape to dismiss. Choose Manual to stop automatic prompts or Off to disable keyboard suggestions. The Explore button still works. Hints hides the analysis layers.

Choose a result to inspect Why?, then Insert, + Pad or Map. With Why? unchecked, results insert immediately. Fits this line estimates two syllables per beat for one bar. Set Beat syl in Advanced to supply the remaining syllable count yourself. Press Enter to apply a typed filter. The estimate ignores audio timing and unknown words.

Word Map lets you change senses, follow connections and return with Back. More cycles through pages. List view names each relationship. Dictionary shows pronunciations, definitions and related vocabulary. Coverage is English, with US English pronunciations from CMUdict and definitions from WordNet.

Pad saves words and ARPAbet pronunciations per song. Derive copies only the rhyme tail from a known word. Add any missing initial sounds before saving. The local index reloads after a pronunciation change.

## Perform

Add local recordings with + Beat. Choose alternate tracks in the queue. Relink replaces the path while keeping cue points. Decoding uses Windows Media Foundation, subject to installed codecs and a 256 MiB decoded limit. F5 toggles playback. Set BPM manually or tap, then check beats per bar and downbeat in seconds. Mark in and Mark out during playback or type seconds and select Set cue. The 4 bars button snaps the start to a bar and sets four bars. Enable Loop and press Play. Count in adds one bar before playing. Offset ms delays time display and section following to compensate for output latency. Perform follows section cues. Seeking into a cue selects that section.

## Development

Run npm run build from app using PowerShell 7, Node, Blood 0.0.27, full LLVM, MSVC, Windows SDK and .NET Framework 4.8. The first build fetches checksum-pinned NAudio 2.2.1 packages. The build runs isolated tests with synthetic data and silent playback, then creates the ZIP. The legacy Windows Forms preview is available via npm run build:preview. For the experimental Blood window, build apps/desktop/native with blood build --offline after fetching its locked dependencies. No automatic migration or cloud sync.
