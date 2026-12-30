# BloodRhymes original product brief

Archived 30 December 2026. The five sections below preserve the author's original notes verbatim. Treat competitor comparisons, performance estimates, toolchain availability and licensing assumptions as research leads to verify before publication or redistribution.

For current implementation decisions, see the [roadmap](02-roadmap.md), [architecture](architecture.md), [design tokens](design-tokens.md) and [clean-room specification](01-clean-room-spec.md). The proposed API and Node.js fallback below are historical options. The current Blood interface lives in [phonetics.blood](../core/phonetics.blood).

---

1. STACK & TECHNICAL CONTEXT (BLOOD, RUNE, NEXT.JS, RUST, ELECTRON)

- Ecosystem identified: Anomaly (anomalyco, creators of OpenCode) built:
  - Blood: Compiled systems language targeting native binaries and WebAssembly. Compile-time memory checks, no garbage collector, no Rust-style lifetime annotations, explicit side-effect declarations (needs), built-in property testing, and batteries-included standard libraries (databases, networking, cross-platform UI).
  - Rune: Native GPU-accelerated UI framework (written in Rust) rendering directly via Metal, DirectX 12, Vulkan, or WebGPU with vector outline text. Powers OpenCode Desktop without Electron/Chromium bloat.
- Blood vs. Rust vs. Next.js:
  - Blood: Native + WASM, compile-time memory checks, no GC, no lifetimes, explicit effects (needs), very new/smaller ecosystem.
  - Rust: Native + WASM, compile-time borrow checker + lifetimes, no GC, implicit effects, mature crate ecosystem, steeper learning curve.
  - Next.js: Web framework (React/TS), garbage collected, needs Electron/Tauri for desktop, massive npm ecosystem, lower learning curve.
- Blood/Rune (or Rust/Rune) vs. Electron:
  - Rendering: Direct GPU (Metal/DX12/Vulkan/WebGPU) vs. full bundled Chromium + HTML/CSS/DOM.
  - Footprint & startup: Tiny binary, low RAM, instant native startup (10-100x faster) vs. heavy bundled Chromium + Node.js and slower startup.
  - UI ecosystem: Newer custom/native components vs. entire web ecosystem (React, Tailwind, shadcn).
- Reference app identified:
  - The McGill English Dictionary of Rhyme with VersePerfect (by Bryant McGill, Windows-only legacy app — rhyming dictionary, near-rhymes, phonetic matches, definitions, syllable counts, visual word map/hyperbolic thesaurus, built-in lyric/verse editor).
  - Note: No native macOS version; requires CrossOver/Wine/Parallels/UTM, or alternatives like MasterWriter, RhymeZone, and WordHippo.
- Maturity tradeoff:
  - Blood + Rune for experimenting with Anomaly's new stack.
  - Rust + Rune (or Tauri) for native performance today with a mature ecosystem.
  - Electron + Next.js/React for shipping fastest with web UI skills.
