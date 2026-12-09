# Apply

A private web app that helps one applicant write fellowship applications from their own work. **The AI asks, you write, the AI checks.**

Student project by Faye Yan Zhang for TAC 376 Engineering AI Products.

## Open it
- App: https://claude.ai/artifact/DdQyrb6CfKZb6advGV2xB7
- It is **private to my Claude account**. I will show it live. If the instructor needs to open it, I will decide how to share it first.
- It needs a Claude sign-in. AI requests count toward the signed-in person's own Claude usage. There is no API key.
- The first time Apply uses Claude, the page asks for permission.

## Try one journey (10 minutes, made-up text)
1. **My materials:** paste or upload a document, and check its text.
2. **Write > Section rules:** add the funder's instructions, a word limit, protected terms, and claims.
3. **Interview:** answer a question, then press **Add to my draft** and choose where and how.
4. **Suggest changes:** accept, edit, or keep your wording inside the text, then **Finish review**.
5. **Checks and finishing:** look at the checks, then copy or download the draft.
6. **Behind the scenes:** see what was searched, sent, returned, and checked.

## How it works

```mermaid
flowchart TD
    A[My documents] --> S[Keyword search]
    R[Section rules and claims] --> Q
    S --> Q["Interview question (AI)"]
    R --> T["Madlibs template (AI)"]
    S --> T
    O[Old applications] --> C["Compare old text with new rules (AI)"]
    R --> C
    S --> C
    Q --> M[I answer]
    T --> M
    C --> M
    M --> P{I choose where and how}
    P --> D[My one draft]
    I[I type directly] --> D
    D --> E["Suggested changes (AI)"]
    W[My writing samples] --> E
    E --> K["Checks (code)"]
    K -->|first failure: retry once| E
    K --> V{I accept, edit, or keep mine}
    V --> D
    D --> F["Final checks (code)"]
    Z[Zotero export] --> F
    F --> X[Copy, download, change log]
    L[(Step-by-step log)]
    S -.-> L
    Q -.-> L
    T -.-> L
    C -.-> L
    E -.-> L
    K -.-> L
    V -.-> L
```

**Two AI capabilities:** (1) grounded retrieval: search of my own documents supplies interview questions, templates, and comparisons; (2) an orchestrated workflow (prompt chaining with a verification loop and human approval): ask, write, suggest, check, retry once, approve, and check again. Code decides the order; no AI directs other AIs.

**What code enforces:** my draft changes only when I add, type, or accept; suggested edits are shown as changes; limits, protected terms, Madlibs answers, and author-year citations are checked; quotations in questions are looked up in my materials.

**What code can't judge:** whether meaning or a claim survived. I decide that.

## Files
| Path | What it is |
|---|---|
| `app/` | Current code |
| `app-versions/1.0.1 Baseline/` | Frozen Baseline, read-only, with file fingerprints; used for the original ten tests |
| `app-versions/1.1 Baseline + new tests/`, `1.1.1 ...` | Same engine (`core.js`), with three new tests, then an easier Change button |
| `app-versions/1.2 Experiment 1/` | Used for Experiment 1 |
| `app-versions/1.3 Experiment 2/`, `1.3.1 Experiment 2/` | Experiment 2; 1.3.1 adds Start over |
| `app-versions/1.4 Optional voice notes/`, `1.4.1 Clearer Tests/` | Voice notes for everyday writing, off by default, not tested for benefit; 1.4.1 rearranges the Tests screen |
| `app-versions/1.5 Repeats/`, `1.5.1 Repeats/` | Repeat runs and tracking, with the same AI instructions and scoring; 1.5.1 adds repeat controls to each page |
| `app-versions/1.6 Experiment 3/` | Experiment 3 (search with suggested words); current app, same as `app/` |
| `app-versions/0.6` | Interview screen before my usability finding |
| `test materials (made up)/` | Invented documents for a realistic try; begin with START HERE |
| `reports/`, `proposals/` | Reports with screenshots; plan and proposals |
| `archive-superseded/` | Older copies that no result depends on |
| `evidence/` | Results, logs, and sheets; see `evidence/INDEX.md` |

Run the code checks with Node.js: `node core.test.cjs` inside `app/`. They need no Claude access. Opening `app/index.html` directly shows the screens, but without Claude and without saving.

## Limitations
- I am the only tester. The 13 tests use short, made-up material.
- Claude's hosting may add instructions I can't see, and it reports no token counts. Costs are estimates.
- Apply asks for `claude-opus-5-5` and logs whether it answered. Runs answered by another model don't count.
- Search matches keywords and can miss a passage that uses different words.
- PDFs must contain text; scanned pages aren't read. Footnotes aren't checked against Zotero.
- Adapt old text, suggested places, and edits to a single passage aren't covered by the 13 tests.
- Use by other people, including saving, has not been tested.
- Materials are stored on Claude's servers, and relevant text is sent to Claude.
