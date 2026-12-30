# Corpus

Implement explicit, offline-capable imports. Pin source revisions and checksums, validate imported input, and include source URI, license, attribution, and format version in the output manifest. Preserve upstream notices beside any redistributed data.

| Input | Import path |
| --- | --- |
| [CMUdict](https://github.com/cmusphinx/cmudict) | Base pronunciation list, alternate entries, vowel stress, and phone inventory (`cmudict.dict`). Preserve its upstream `LICENSE` notice. |
| [Princeton WordNet 3.1](https://wordnet.princeton.edu/license-and-commercial-use) | Senses, part of speech, definitions, idioms, synonyms, antonyms, word families, and conceptual word-map edges (`wordnet.tsv`, built reproducibly by `node corpus/build-wordnet.mjs`). Preserve `WORDNET-LICENSE`. |
| [Kaikki/Wiktionary](https://kaikki.org/dictionary/) | Optional user-side import. Review the underlying entry and dump terms before distribution. Any share-alike content stays outside the MIT distribution. |

The base loader takes a local source file, normalizes terms, validates phones and stress, and retains all distinct pronunciations. Lexical builders supply definitions and typed edges separately. See the [Artist Knowledge Base schema](artist-kb.schema.json) for the private import format.
