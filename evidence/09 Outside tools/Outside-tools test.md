# Outside-tools test (December 1, 2026, 8:31 PM)

**Why:** after 1.10, I wanted to know which outside tools Apply could use on Claude's hosting before building any of them.
**How:** a separate, private test page (https://claude.ai/artifact/Ky7JURnh6FrU6fKjE4hspc; copy: `outside-tools-test-page.html`) sent one fixed request to each tool. No personal data. Run once, in my signed-in Claude account. Screenshot: `outside-tools-test.png`.

| Test | Result | What it means for Apply |
|---|---|---|
| Crossref API | Blocked ("Failed to fetch") | The page can't call Crossref directly |
| OpenAlex API | Blocked ("Failed to fetch") | Not directly. The official OpenAlex connector for claude.ai remains a possible route (the page may call my connectors); not tried |
| WebAssembly | Works | Transformers.js can run |
| Transformers.js library from a CDN | Works | The library loads |
| Embedding model download (Hugging Face) | Blocked ("Failed to fetch") | The model can't be downloaded from Hugging Face. It might be served with Apply's own files instead (about 23 MB); not tried |

**Conclusion:** search by meaning is possible only if the model is packaged with Apply; citation lookup is possible only through a claude.ai connector. Neither is built. "Failed to fetch" doesn't say whether the hosting or the website refused, but either way the page can't use it.

---

# Packaged model test (December 1, 2026, 8:38 PM)

**Why:** the first test showed the model can't be downloaded from Hugging Face, so I tried packaging it with the page's own files.
**How:** a second private test page (https://claude.ai/artifact/Ad4j5fjc567uKLeZjmqodz; copy: `packaged-model-test-page.html`). The model (all-MiniLM-L6-v2, quantized, 23 MB) and the WebAssembly engine (21.6 MB) were compressed and stored as text, because the host refuses binary files and the upload limit is 20 MB per file. Five made-up passages modelled on test 13 were ranked by meaning against the test 13 section. Run once. Screenshot: `packaged-model-test.webp`.

| Step | Result |
|---|---|
| Load Transformers.js | Works |
| Read the model and engine from the page's own files | Works: 3.6 s |
| Start the model | Works: 0.9 s |
| Turn the section and 5 passages into meaning vectors | Works: 1.06 s (6.0 s in all) |

| Passage (made up) | Meaning score | Shares a keyword? |
|---|---:|---|
| Conference abstract on sports broadcasts | 0.467 | yes: broadcasts |
| Studio tour | 0.374 | no |
| Course syllabus | 0.345 | no |
| **"Nobody ever gave us a penny…"** | **0.200** | no |
| Grandmother's repair logbook | 0.114 | no |

**Result:** technically possible, but the small model didn't solve the problem. It ranked the needed passage 4 of 5, and it ranked first the same sports-broadcast abstract that misled keyword search in test 13. It doesn't connect "paid" with "Nobody ever gave us a penny".
**Decision (draft, mine to confirm):** don't add this model to Apply. Wider search in 1.10, where Claude chooses among the passages, is the more promising route, since reading that sentence as being about pay needs understanding, not word similarity. That is still untested with the real Claude. One made-up example run once, so it doesn't prove that every small model fails.
