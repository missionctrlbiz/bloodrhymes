# Security Policy

## Supported Versions

| Version | Supported |
| --- | --- |
| `0.10.x` | Yes |
| `< 0.10.0` | No |

## Reporting a Vulnerability

Please report security issues privately rather than opening a public GitHub issue:

1. Use [GitHub Private Security Advisories](https://github.com/missionctrlbiz/bloodrhymes/security/advisories/new) on `missionctrlbiz/bloodrhymes`.
2. Include a clear description of the issue, affected files or endpoints, reproduction steps, and potential impact.

We aim to acknowledge reports within 72 hours and coordinate a fix before public disclosure.

## Security & Privacy Model

- **Offline-first core:** Phonetic analysis, rhyme lookup, syllable counting, and dictionary exploration run locally via Blood compiled to WebAssembly (`build/bloodrhymes.wasm`) or a native Windows library (`Phonetics.dll`).
- **No telemetry or cloud lock-in:** No user accounts, tracking, or background uploads.
- **Outbound Privacy Gate:** Connecting an external OpenAI-compatible model is opt-in; nothing leaves your device unless a model is configured. The **Intel & Voice** panel shows an illustrative preview of the outbound JSON context (anchored at the end of the current section), and cursor-anchored context is sent when you request a draft — or automatically on Enter if that preference is enabled in **Writing & Autocomplete**.
- **CI supply chain:** All GitHub Actions in `.github/workflows/ci.yml` are pinned to full 40-character commit SHAs and run with minimal `contents: read` permissions (except the dedicated `deploy-pages` job on `main`).

## Native & FFI Boundary

BloodRhymes keeps native/FFI declarations strictly scoped to what the studio architecture requires:

| Package | Declaration | Purpose & Scope |
| --- | --- | --- |
| `core/package.blood` | `ffi: Ffi { symbols: ["query", "open_index", "open_studio", "replace_studio", "lookup_index", "close_index"] }` | C-ABI / WebAssembly exports invoked by the browser worker (`apps/web/`) and the Windows WPF host (`apps/desktop/`, `Phonetics.dll`). Operates purely on caller-owned byte buffers with no filesystem, process, or network calls. |
| `proof/package.blood` | `ffi: Ffi { symbols: ["rhymes"] }` | Standalone platform-proof fixture verifying Blood C-ABI / WASM interop against a small in-memory pronunciation table. |
| `apps/desktop/native/package.blood` | `allow_ffi: true` on `ui` and `ui.app`; `allow_callbacks: ["blood_ui_live_relayout_cb"]` on `ui` | Experimental native Blood GUI prototype. Grants are restricted to first-party Blood toolchain packages (`source: .Blood`) needed for OS window creation and live layout callbacks. |
