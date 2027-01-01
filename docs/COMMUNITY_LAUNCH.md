# BloodRhymes — Community Launch Pack

Ready-to-post copy for the **Blood programming language** community channels, Reddit, Hacker News, and email announcements.

---

## Target Communities

| Channel | URL / Handle | Angle |
|---|---|---|
| **Dedicated Blood Subreddit** | `r/Blood_AI_Language` | Full technical + creative showcase, WASM + native DLL build notes, open to contributors |
| **Blood Discord** | [Official invite](https://discord.gg/blood-lang) | Share a demo and ask for feedback in the appropriate showcase channel |
| **Awesome Blood** | [Contribution guidelines](https://github.com/awesome-blood/awesome-blood/blob/main/contributing.md) | Suggest the studio for the creative tools directory |
| **Programming Languages** | `r/ProgrammingLanguages` | Systems-to-creative showcase: Blood + WASM worker + WordNet 3.1 offline index |
| **LocalLLaMA** | `r/LocalLLaMA` | Offline-first lyric studio with BYO OpenAI-compatible model + Outbound Privacy Gate |
| **OpenCode Community** | `r/opencode` | Built with Blood (from the OpenCode team), includes local MCP server |
| **Hacker News** | `Show HN` | Zero-dependency offline lyric studio powered by Blood WASM + client-side Web Audio |

---

## 1. Reddit Post (`r/Blood_AI_Language`, `r/opencode`, `r/ProgrammingLanguages`)

**Title:** Showcasing BloodRhymes — an offline-first Lyric Studio with a Blood WASM + native Windows phonetic engine (MIT, open to contributors)

**Body:**

Hey everyone — we built **BloodRhymes**, a free, MIT-licensed songwriting & phonetic studio powered by a **Blood** core (`core/*.blood`) compiled to **both WebAssembly** (for the web studio) and a **native Windows DLL** (`Phonetics.dll` for WPF).

**What makes it real:**
- **100% offline phonetic & lexical engine:** CMUdict (135,166 entries) + Princeton WordNet 3.1 indexed locally in the browser via Blood WASM (or native DLL on Windows). Zero accounts, zero telemetry.
- **Honest autocomplete (zero fake Mad-Libs):** Offline mode surfaces real Blood exact/near rhymes (with proper-noun/brand noise demoted), WordNet imagery, Saved Words, Artist KB, Track KB, and Wiki Context — never canned filler sentences.
- **Client-side Web Audio timeline analyzer:** Local-only `decodeAudioData` computes a per-second RMS energy curve, peak markers, dynamic section labels (`Intro` / `Verse` / `Hook` / `Breakdown`), BPM estimate with manual fallback, and recommended syllable density.
- **Per-song audio isolation + studio scratch takes:** Stable song IDs keep each track's backing beat, waveform, cues, and 128 kbps Opus mic take isolated even when reordering in Album View.
- **Transparent Outbound Privacy Gate + BYO OpenAI-compatible models:** Connect Ollama, LiteLLM, vLLM, or any OpenAI-compatible endpoint (via optional local env-var proxy so keys never touch browser storage). Inspect the exact JSON context payload before sending anything.
- **Local MCP server included:** `node mcp/server.mjs` exposes rhyme lookup, pronunciation analysis, dictionary lookup, word map, and optional read-only Artist KB search.

**Builds & Source:**
- GitHub Repo: `https://github.com/missionctrlbiz/bloodrhymes`
- Releases: Web Studio `v0.4.0` + Windows WPF `v0.3.0` (`npm run build` passes cleanly with 100 warm queries in ~20 ms native)

We're **open to developers and contributors** — especially if you're interested in Blood WASM ergonomics, DSP/stem mixing, multi-syllable rhyme scoring, or mobile companions. Would love feedback from the Blood community!

---

## 2. Reddit Post (`r/LocalLLaMA`)

**Title:** BloodRhymes — offline-first songwriting studio (WASM + WordNet 3.1) with BYO OpenAI-compatible endpoints & an Outbound Privacy Gate

**Body:**

Built an open-source (MIT) lyric studio that runs 100% offline with a compiled Blood WASM phonetic engine (CMUdict + WordNet 3.1) and treats LLMs as strictly optional, transparent collaborators.

Highlights for local-model folks:
- **Zero fake offline templates** — real rhymes, imagery, and KB matches only.
- **BYO OpenAI-compatible endpoints** — works directly with Ollama (`localhost:11434/v1`), vLLM, LiteLLM, or through a zero-dependency local env-var proxy (`serve-web.mjs`) so API keys never sit in browser storage.
- **Outbound Privacy Gate** — displays the exact JSON context payload (`Lyrics + Track KB + Artist KB + Wiki + Web Audio Energy Window`) before sending anything.
- **Per-song audio analysis** — decodes your beat locally with Web Audio API to feed bar count, BPM, energy trend, and target syllable density into optional next-line prompts.

Source & releases: `https://github.com/missionctrlbiz/bloodrhymes` (MIT, PRs welcome).

---

## 3. Show HN Pitch

**Title:** Show HN: BloodRhymes – Offline Lyric Studio powered by Blood WASM and Web Audio

**Body:**

BloodRhymes is an open-source (MIT) songwriting studio built on a Blood phonetic & lexical engine compiled to both WebAssembly and a native Windows DLL. It runs completely offline using CMUdict (135k entries) and WordNet 3.1, analyzes backing tracks client-side with the Web Audio API (RMS energy curve, dynamic sections, BPM estimate), and includes an optional BYO OpenAI-compatible endpoint manager with a transparent Outbound Privacy Gate.

Repo & prebuilt web/Windows releases: `https://github.com/missionctrlbiz/bloodrhymes`

---

## 4. Announcement Email / Newsletter Template

**Subject:** Introducing BloodRhymes — Offline Lyric Studio Built in Blood (Open Source)

Hi everyone,

We're excited to share **BloodRhymes — Lyric Studio**, an open-source (MIT) songwriting studio built on a real **Blood** phonetic engine compiled to both **WebAssembly** (Web Studio v0.10.0) and **native Windows** (WPF v0.10.0).

**What's inside:**
- **Local Blood WASM + CMUdict (135,166 entries) + Princeton WordNet 3.1** — fast, private, offline rhyme and imagery exploration.
- **Honest Autocomplete & Per-Track Knowledge Base** — Artist KB, Track KB, Wiki context insert, and zero canned sentence templates.
- **Client-Side Web Audio Timeline Awareness** — per-second energy curves, dynamic section labels, BPM estimation, and recommended syllable density.
- **Per-Song Audio & Studio Scratch Takes** — isolated backing tracks and 128 kbps Opus mic recording with inline playback and download.
- **Outbound Privacy Gate & BYO OpenAI-Compatible Models** — zero API keys required; connect Ollama, LiteLLM, or any OpenAI-compatible endpoint when you want optional full-line ideas.
- **Local MCP Server** — connect your own agents and workflows cleanly.

**Get it on GitHub:** `https://github.com/missionctrlbiz/bloodrhymes`

We're open to developers, musicians, and Blood enthusiasts who want to help shape what comes next — from multi-syllable rhyme scoring and beat-tracking to native desktop and mobile builds.

Thanks for building with us,
MissionCTRL
