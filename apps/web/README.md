# BloodRhymes browser studio

From the app root, run `npm run build:web` with Blood 0.0.27, LLVM and Node installed. Run `npm run web` and open http://localhost:4173/apps/web/. Keep this local server running while using the studio. The server binds to loopback and only serves the web assets, engine, dictionary and attribution files.

The worker loads the compiled Blood module, CMUdict and Princeton WordNet from the local server. It retains an in-memory index for rhyme lookup, word maps, definitions, syllable analysis and Ctrl+Space completion. Song text stays in browser storage for this origin. Export drafts before clearing browser data. There is no remote lookup fallback. Reopening without the local server is not supported.

CMUdict and WordNet have separate licenses in the corpus directory. The browser editor is separate from the Windows rehearsal app.
