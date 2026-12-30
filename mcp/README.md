# Model Context Protocol

Planned local stdio tools expose `rhyme_lookup`, `pronunciation_analyze`, `dictionary_lookup`, `word_map`, and `artist_kb_search`. Each tool calls the same engine contract as the studio. Return source identifiers, pronunciation variants, query coverage, and bounded result sets. Artist searches require an explicitly granted local library and are read-only. Keep ordinary protocol logs on stderr.
