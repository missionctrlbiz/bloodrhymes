# v0.1 qualification · Windows x64

The Blood CLI and browser module passed the [foundation tests](../cli/test.mjs) on the pinned CMUdict snapshot with 135,166 source rows and 126,052 normalized keys. Native and VM tests exercise alternate readings, malformed input, phrase composition, stress, normalization, exact and near ranking, and the typed API. Offline Chromium matched native JSON for five full-corpus cases. The tests cover CLI errors, checksum validation, help and execution outside the project folder.

The native UI package installation succeeded using a shallow Git mirror of the official v0.0.27 tag to avoid the full clone timeout. The [lockfile](../apps/desktop/native/package.lock) retains the upstream URL and eleven verified packages. Only the UI dependency receives its required FFI and relayout callback grant. In apps/desktop/native run `blood pkg fetch --offline` after the initial fetch, then `blood check --offline`, `blood test --engine vm --offline` and `blood test --offline`.

The test resolves the runner’s window-close policy. It does not open a real Blood window. The desktop preview remains Windows Forms. The next trial needs live input, IME, accessibility and playback. The new CLI lives in build/cli to avoid a case-insensitive collision with the preview.
