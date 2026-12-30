# Proposed architecture

The diagram shows the preferred Blood route. Each target must pass the [qualification gates and fallback plan](engineering-review.md) independently. The editor owns drafts and playback even when the engine is unavailable.

```mermaid
flowchart TD
  Source[Open corpus imports] --> Data[Versioned lexicon and provenance]
  Data --> Native[Blood core native]
  Data --> Wasm[Blood core WASM]
  Native --> Desktop[Native GPU studio]
  Native --> CLI[bloodrhymes CLI]
  Native --> MCP[Local MCP server]
  Wasm --> Web[Offline PWA]
  Wasm --> Mobile[Mobile companion]
  Desktop <--> Library[Private local song and artist library]
  Web <--> Library
  Mobile <--> Library
  Library --> CLI
  Library --> MCP
```

Each target opens its own local library. Portable backups move songs and artist data between devices. The shared core consumes normalized index data and returns typed results. Host adapters handle storage, screens, transport, and permissions. Keep audio and sync outside the lookup path. Grant explicit library access before enabling private CLI or MCP queries.

