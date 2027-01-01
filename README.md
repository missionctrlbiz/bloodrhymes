<p align="center">
  <img src="docs/assets/hero-banner.webp" alt="BloodRhymes — Lyric Studio built in Blood" width="100%" />
</p>

<h1 align="center">BloodRhymes — Lyric Studio</h1>

<p align="center">
  <strong>Offline-first songwriting, phonetic rhyme analysis, audio-aware rehearsal, and transparent AI assistance — powered by the <a href="https://blood-lang.org">Blood programming language</a>.</strong>
</p>

<p align="center">
  <img alt="Built in Blood" src="https://img.shields.io/badge/Core-Blood_WASM_%2B_Native-C83737?style=flat-square&labelColor=0E0F12" />
  <img alt="Web v0.10.0" src="https://img.shields.io/badge/Web_Studio-v0.4.0-D6334C?style=flat-square&labelColor=0E0F12" />
  <img alt="Windows WPF v0.10.0" src="https://img.shields.io/badge/Windows_WPF-v0.3.0-8CB0F5?style=flat-square&labelColor=0E0F12" />
  <img alt="Offline First" src="https://img.shields.io/badge/Offline-CMUdict_%2B_WordNet_3.1-66CBA8?style=flat-square&labelColor=0E0F12" />
  <img alt="License MIT" src="https://img.shields.io/badge/License-MIT-9AA0B0?style=flat-square&labelColor=0E0F12" />
</p>

---

**[BloodRhymes Lyric Studio](https://bloodrhymes.pages.dev/)**

Start with a short prompt or choose Start Blank. BloodRhymes turns the prompt into an editable song brief, saves the Track and Artist KB locally, and opens an empty lyric editor. The hosted studio runs rhyme and dictionary lookups in your browser. Cloudflare Pages serves the static app and its data files. For the optional server-side model proxy, run the downloadable web package locally. A direct model endpoint used from the hosted app must allow browser requests from the Pages origin.

## Why BloodRhymes Exists

Most songwriting tools either lock artists into noisy web apps that send every draft to the cloud, or trap them in sterile text boxes with no phonetic awareness. **BloodRhymes** is a fast, obsidian-dark creative control room built on a real **Blood** phonetic & lexical core (`core/*.blood`) compiled to both **WebAssembly** (for the browser) and **native DLL** (for Windows WPF).

- **Zero accounts. Zero cloud lock-in. Zero telemetry.**
- **Runs 100% offline** with **CMUdict (135,166 entries)** + **Princeton WordNet 3.1** indexed locally inside your browser or desktop app.
- **Inline autocomplete works without setup.** It ranks reusable lines from song sections, Artist KB, Track KB and Wiki context, or offers a phonetic rhyme starter when it has enough lyric context. Tab accepts and Escape dismisses. A connected model is optional for writing new continuations.
- **Bring Your Own OpenAI-Compatible Model** (Ollama, LiteLLM, vLLM, OpenAI, etc.) with a live **Outbound Privacy Gate** showing the exact JSON payload before anything leaves your device.

> **Open to Developers & Contributors** — BloodRhymes is an open MIT flagship built to showcase real-world systems + creative tooling in **Blood**. [Try a test session or contribute](CONTRIBUTING.md). Compiler feedback, phonetic corpus extensions, mobile ports, and MCP integrations are welcome.

---

## Screenshots

| Write & Context Drawer | Explore & Word Map |
| :---: | :---: |
| ![Write view](docs/assets/write.png) | ![Explore view](docs/assets/explore.png) |

| Rehearse & Audio Cueing | Album View & Multi-Song Library |
| :---: | :---: |
| ![Rehearse view](docs/assets/rehearse.png) | ![Album View](docs/assets/album-view.png) |

| Artist KB & Per-Track KB | Intel & Voice (Outbound Privacy Gate) |
| :---: | :---: |
| ![Artist KB](docs/assets/artist-kb.png) | ![Intel & Voice](docs/assets/intel-voice.png) |

| Settings — OpenAI-Compatible Models & Dictionaries |
| :---: |
| ![Settings Models](docs/assets/settings-models.png) |

---

## Key Features

### 1. Real Offline Phonetic Engine (Blood WASM + Native)
- Exact rhymes, near/slant rhymes, syllable counting, stress patterns, and rhyme-scheme detection (`AABB`, `ABAB`, etc.) computed locally by `core/*.blood` compiled to `build/bloodrhymes.wasm` and `Phonetics.dll`.
- Everyday songwriting ranking demotes rare proper-noun/brand noise and promotes real, singable English words relevant to your lyrics and KB.
- Plain-English UI labels everywhere — zero raw ARPAbet codes cluttering your writing surface.

### 2. Honest Autocomplete & Knowledge Base
- **Artist KB** (global voice, themes, imagery, vocabulary, custom pronunciations) + dedicated **Track KB** per song (mood, avoid list, notes, and pinned **Wiki Context**).
- One-click **Insert to Track KB** from the **Wiki** sub-tab in both **Write** and **Explore**.
- Full-height editor-style KB workspace with quick section inserts and live word/character counts.
- Optional **Generate Next Line** button powered by your configured OpenAI-compatible model — clearly labeled **Model Idea** with full provenance (`Lyrics + Track KB + Artist KB + Wiki + Audio Window`).

### 3. Client-Side Web Audio Timeline Analyzer & Isolated Per-Song Audio
- Local-only `AudioContext.decodeAudioData` analysis (zero uploads) computing:
  - Per-second normalized RMS energy curve & peaks
  - Dynamic section labels (`Low Energy / Intro`, `Steady Verse`, `High Energy / Hook`, `Drop / Breakdown`)
  - Onset-envelope BPM estimate with graceful fallback to manual BPM
  - Active section summary (`window`, `bars`, `energyLevel`, `trend`, recommended `syllableDensity`)
- Subtle dynamic intensity shading and hover tooltip (`MM:SS · Bar N · Energy %`) on the waveform.
- **Stable ID-keyed per-song audio isolation:** every song keeps its own backing track, waveform, cues, loop points, and recorded scratch take — even after reordering songs (`↑` / `↓`) in **Album View**.
- Studio-style **Scratch Take** recording (`echoCancellation: false`, `noiseSuppression: false`, `autoGainControl: false`, `48 kHz`, `128 kbps` Opus) with inline `<audio controls>` playback, `.webm` download, and discard controls.

### 4. Audio-Aware Rehearsal & Non-Blocking Countdown
- Non-blocking inline pre-roll countdown pill + thin progress bar (lyrics are never covered by a modal).
- Word-level timing highlight and line-level **`Cue Current Line`** stamping with smooth interpolation between anchors.
- Built-in **Beat Preview** mode so you can rehearse cadence even before attaching a backing track.
- Export `.lrc`, `.srt`, and `-cues.json` cue sheets.

### 5. Slim Responsive Studio Deck & Pinned Navigation
- **Desktop (`>= 1024px`):** Single sleek `86px` 3-zone rail (`Album + Audio` | `Transport + Waveform` | `Speed / Loop In / Volume`).
- **Tablet / Split-View (`600px–1023px`):** Clean 2-row deck with inline compact pills (no towering dials).
- **Mobile (`< 600px`):** Compact `120px` mini-deck with zero horizontal overflow.
- **Pinned Sidebar Footer:** `Album View`, `Artist KB`, `Intel & Voice`, and `Settings` remain visible at all times while your library scrolls smoothly above them.

### 6. Outbound Privacy Gate & BYO OpenAI-Compatible Proxy
- **Zero keys required.** Works offline out of the box.
- Manage multiple OpenAI-compatible endpoints (**Ollama**, **LiteLLM**, **vLLM**, **OpenAI**, etc.) with **Fetch Models**, **Test Connection**, latency readout, and an aligned **Active Model Summary**.
- **Outbound Privacy Gate** inside **Intel & Voice** displays the exact JSON context payload before you send anything.

---

## Architecture

```text
BloodRhymes/
├── core/                 # Blood language phonetic & lexical engine (*.blood)
├── apps/
│   ├── web/              # Lyric Studio v0.10.0 (vanilla HTML/CSS/JS + Blood WASM worker)
│   ├── desktop/          # Windows WPF Studio v0.10.0 (C# + native Phonetics.dll)
│   │   └── native/       # Experimental Blood native UI exploration
│   └── mobile/           # Future companion lane
├── cli/                  # BloodRhymes CLI + tests
├── mcp/                  # Optional local MCP server (rhyme, dict, word map, KB search)
├── corpus/               # CMUdict + Princeton WordNet 3.1 + licenses
├── assets/brand/         # SVG marks, favicons, icons
├── build/                # Prebuilt bloodrhymes.wasm (for zero-build web start)
├── docs/                 # Specs, architecture notes & screenshots
└── serve-web.mjs         # Zero-dependency local HTTP server + optional env-var proxy
```

---

## Quick Start

### Web Studio (`apps/web/` — Cross-Platform)

Requires **Node.js 18+**. Runs 100% offline with zero dependencies:

```bash
node serve-web.mjs
```

Open **`http://127.0.0.1:4173/apps/web/`** in your browser.

#### Optional: Server-Side OpenAI-Compatible Proxy (No Keys in Browser)

If you want to connect LiteLLM, vLLM, OpenAI, or any OpenAI-compatible gateway without exposing API keys in browser storage:

```bash
# Copy .env.example as reference, then export in your shell:
export OPENAI_BASE_URL="https://your-openai-compatible-gateway.example/v1"
export OPENAI_API_KEY="your-api-key"
node serve-web.mjs
```

On Windows PowerShell:

```powershell
$env:OPENAI_BASE_URL = "https://your-openai-compatible-gateway.example/v1"
$env:OPENAI_API_KEY  = "your-api-key"
node serve-web.mjs
```

Then in the app: **Settings → Models & Dictionaries → Local Proxy (Env Vars) → Fetch Models → Test Connection → Set Active Model**.

> **Security:** Never commit `.env` files or API keys. `.gitignore` excludes `.env*` by default while keeping `.env.example` committed.

### Windows Desktop Studio (`apps/desktop/` — WPF v0.10.0)

Download **`BloodRhymes-Windows-v0.3.0-win-x64.zip`** from the [Releases](../../releases) page, extract, and run `BloodRhymes.exe` — or build from source on Windows with the Blood toolchain + PowerShell:

```bash
npm run build
```

### CLI & MCP Server

```bash
npm run build:cli && npm run test:cli
node mcp/server.mjs
# Optional read-only Artist KB access:
node mcp/server.mjs --allow-kb --kb artist-kb.json
```

---

## Open to Developers — How to Contribute

We're actively inviting developers, systems engineers, musicians, and Blood enthusiasts to jump in:

- **Blood Core (`core/`):** Improve multi-syllable rhyme scoring, regional pronunciation rules, and WASM bundle size.
- **Audio & DSP:** Beat-tracking confidence, client-side mic + backing-track stem mixing for scratch takes, and tempo-locked section auto-detection.
- **Desktop & Mobile:** Expand `apps/desktop/native/` and explore mobile companion builds (`apps/mobile/`).
- **MCP & Tooling:** Add structured rhyme-scheme tools and export plugins.

Check [`docs/01-clean-room-spec.md`](docs/01-clean-room-spec.md), [`docs/02-roadmap.md`](docs/02-roadmap.md), and [`docs/architecture.md`](docs/architecture.md) to get oriented.

---

## Licenses & Credits

- **BloodRhymes source code:** [MIT License](LICENSE)
- **Blood programming language:** [blood-lang.org](https://blood-lang.org) · [github.com/anomalyco/blood](https://github.com/anomalyco/blood)
- **CMU Pronouncing Dictionary:** [`corpus/LICENSE`](corpus/LICENSE)
- **Princeton WordNet 3.1:** [`corpus/WORDNET-LICENSE`](corpus/WORDNET-LICENSE)
