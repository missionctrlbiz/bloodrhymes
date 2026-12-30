# v0.0 platform proof · Windows x64 · 2026-12-30

Decision: proceed to the v0.1 Blood dictionary loader. Keep the editor and audio hosts replaceable. The following are isolated engineering checks, not a shipping writing session.

## Reproduce

Use elevated PowerShell 7 from the app directory. Install Blood 0.0.27, Visual Studio Build Tools 2022 (MSVC v143 x64/x86 and Windows SDK 10.0.26100), full LLVM 23.1.7 with clang and wasm-ld on PATH, Node 24 and .NET Framework 4.x. The Clang 19.1.5 bundled with Visual Studio built Windows binaries but lacked the wasm32 backend. Use the full LLVM first on PATH.

Supply playwright-core via Node resolution or set PLAYWRIGHT_CORE to the package directory. Set CHROMIUM_PATH to a Chromium headless executable if using an existing browser installation. This run used playwright-core 1.57.0 and Chromium headless shell revision 1223. No provider keys or artist files are needed.

Run `pwsh -NoProfile -File proof/run.ps1`. The runner creates temporary executable-specific outbound firewall blocks and removes each in a finally block. Browser tests use an isolated offline context and abort requests. Compilation uses Blood offline mode. These controls cover test processes, not other applications. The previous preview binary stays in build/ and outputs go to build/proof/.

## Results

- Blood VM and native tests passed. The [fixture](../proof/main.blood) derives the suffix from the last stressed vowel. Eight pronunciation IDs represent light, night, time, present and past read, seed, bed and alight. All 64 ordered comparisons matched independent expected groups both in the native executable and the browser WASM module. An unknown ID is never a match.
- [Chromium](../proof/browser.mjs) rendered 20 four-bar loops at 120 BPM in 4/4 at 48 kHz. The nonzero cue offset repeated with zero measured sample drift. This tests OfflineAudioContext, without speakers or a microphone. Realtime underruns, Bluetooth, seeking and device changes remain unmeasured.
- The [recovery harness](../proof/recovery.ps1) compiled the real Windows Forms preview with an isolated draft path and a test-only crash between temporary file write and replacement. Mixed Yoruba, French, Arabic, Japanese, combining marks and emoji survived selection replacement, process death, reopen and another edit. The test leaves only synthetic files in a unique build subfolder.
- Native Blood UI remains unqualified. Two dry runs of `blood pkg add ui.app --dry-run` in a disposable package timed out during the upstream Git clone after 120 seconds each. This is a fetch failure. Test IME composition, visual bidi ordering, grapheme deletion, assistive technology and long documents in the chosen editor before adoption. macOS and Linux remain untested.
- The engine is a bounded pronunciation experiment. No production dictionary, interactive beat player or integrated cross-platform editor is implied. Retain the v0.1 acceptance criteria in the [roadmap](02-roadmap.md).

