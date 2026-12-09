# Apply

**An AI helper for your funding applications.** A private web app that helps one applicant write applications from their own work: *the AI asks, you write, the AI checks.* Built for funding applications in general; tested on fellowship applications only.

Faye Yan Zhang · TAC-376 Engineering AI Products · capstone, December 2026

**Repository:** https://github.com/landsharkyz/Apply---AI-Capstone-Project (private; access by invitation). Private material is left out on purpose: backups of my real data, real-use notes, sealed questions, the full working transcript, the course's own PDFs, and screenshots that may show my own writing. Some reports embed those screenshots, so they appear as missing images here.

## What to open first
1. **The engineering memo** (PDF, in `reports/` once exported): the whole story in about 7 pages.
2. **The reports** in `reports/`: Baseline, Experiment 1, 2, and 3, each with its evidence.
3. **The evidence index**, `evidence/INDEX.md`: every result file, log, and card.
4. **The app** (below), best seen in a live demo.

## Results in brief
| | What I tested | Result | Decision |
|---|---|---|---|
| **Baseline** (1.0.1) | 13 made-up tests | Original ten 9 of 10; added three 2 of 3 (after correcting two of my own judgments) | Kept as the reference |
| **Experiment 1: small edits** (1.2) | Claude may only make small, exact edits | Copied claims fell from 16 to 9 of 21 (rule needed 8); read choppier | Undo |
| **Experiment 2: voice notes** (1.3.1) | Approved notes on how I write, tested on my own paragraphs | Baseline picked in 2 of 3 pairs | Undo (notes kept as an option, off by default) |
| **Experiment 3: suggested search words** (1.6) | Claude suggests extra search words | Different-word questions tied 2 to 2; my own documents 5 → 3 | Undo |
| *After testing:* **wider search check** (1.10.1) | Claude reads the passages and chooses; Experiment 3's questions and rule, no locked card | Different-word questions 6 of 6 (Baseline 2); nothing lost; test 13 passed 3 of 3 | Keep: **on by default** since 1.10.2 |
| *After testing:* **checks of 1.10** (1.10.2, test copy) | Review warnings and the ideas check, with the real Claude | Warnings fired on every added commitment in the surprise attack; 7 of 9 judged fair; never changed what Approve all took. Ideas check flagged 7 of 10 lost ideas | Keep both; ideas check stays optional |

Three probes tried to break it: an overlong text, hidden instructions in a PDF, and a funder's rule pushing it to overclaim (see `evidence/06 Break it`).

## Open the app
- Link: https://claude.ai/artifact/DdQyrb6CfKZb6advGV2xB7 (live build **1.10.6**)
- It is **private to my Claude account**. I will show it live; if the instructor needs to open it, I will arrange access first.
- It needs a Claude sign-in. AI requests count toward the signed-in person's own Claude usage. There is no API key.

**Try one journey (10 minutes, made-up text from `test materials (made up)/START HERE.md`)**
1. **My materials:** paste or upload a document and check its text.
2. **Write > Section rules:** add the funder's instructions, a word limit, protected terms, and claims.
3. **Think > Interview:** answer a question, then **Add to my draft**.
4. **Suggest changes:** accept, edit, or keep each change, then **Finish review**.
5. **Checks and finishing:** check, then copy or download.
6. **Behind the scenes:** see what was searched, sent, returned, and checked.

**Since 1.9, Think > Draft from materials** offers two optional first drafts for a section: *Start from my own sentences* (Claude picks and orders my sentences; no AI words) and *Write a first draft with AI* (every sentence comes as a suggested change to review). I added both after my own use; they are not part of any experiment.

**Since 1.10,** review also warns about a new sentence that rewords none of yours, content not in your text, firmer verbs, and words copied from a writing sample, and *Approve all* leaves those changes for you. Two settings per application: an optional **ideas check** after suggested changes (off by default), and **wider search** for interview questions, where Claude chooses the passages a question is based on (**on by default since 1.10.2**; turn it off for keyword search only). Each costs one more request. Added after testing; not part of any experiment.

## How it works
Two AI capabilities: **grounded retrieval** (keyword search over my documents feeds interview questions, templates, and comparisons) and a **checked workflow** (prompt chaining: Claude suggests, code checks and retries once, and I approve every change). Code decides the order; my draft changes only when I type, add, or accept. Full diagram: `proposals/Capstone proposal v06.md`, Part B.

**Names:** the reports say *claims* and *protected terms*; since build 1.7.2 the screen says *main points to keep* and *terms to keep exactly*. They are the same fields.

## Versions
Every tested build is frozen read-only in `app-versions/`, with a note on what changed.

| Builds | What they are |
|---|---|
| 0.6 | Before my Interview usability finding |
| **1.0.1 Baseline**, 1.1, 1.1.1 | The Baseline, then three added tests on the same engine |
| **1.2** · **1.3**, 1.3.1 · **1.6** | Experiments 1, 2, and 3 |
| 1.4–1.5.1 | Optional voice notes, a clearer Tests screen, repeat runs |
| 1.7–1.8.4 | Screens only: clearer instructions, calm design, caret logo. The engine is the same as 1.6, and all 48 logged runs replay identically |
| 1.9, 1.9.1 | Drafts from materials (my own sentences; an AI draft reviewed change by change), added after my own use and not officially tested. 1.9.1 makes the Think side compact. Existing tests unchanged: 48 runs still replay identically |
| 1.10 | Extra checks, responding to my results: warnings for new sentences, unsupported content, firmer verbs, and words copied from writing samples; an optional ideas check; optional wider search. Not officially tested; 72 original checks, 14 added checks, and 48 replays unchanged |
| 1.10.1 | Tests screen only: a *Wider search check* page that reruns Experiment 3's questions and rule with wider search. See `evidence/10 Checks of 1.10` |
| 1.10.2 | Wider search on by default for interview questions, after the check passed Experiment 3's rule. Full write-up: Experiment 3 Report, section 8 |
| 1.10.3–1.10.5 | Tests screen only: a "Start here" story (each experiment's question, change, result, and decision), a build-by-build list, explanations of terms, and exact descriptions of what each experiment changed |
| 1.10.6 | A fifth review warning: a change that adds wording from my AI phrase list (`evidence/02 Baseline/AI phrase list.md`) that my text doesn't have. Added after testing; not tested |

Run the code checks with Node.js: `node core.test.cjs` inside `app/` (72 checks, no Claude access needed).

## Other folders
| Folder | What it holds |
|---|---|
| `proposals/` | The plan and proposals (v06 is current) |
| `evidence/` | Results, logs, locked cards, and sheets; folder 07 is private |
| `test materials (made up)/` | Invented documents for trying the app |
| `archive-superseded/` | Older copies that no result depends on; not part of the submission |
| `app-backups/` | Private backups; not part of the submission |

## Limits
I am the only tester and judge, and most tests use short, made-up material and ran once. Search matches exact words only. Claude's hosting may add instructions I can't see, and costs are estimates. Materials are stored on Claude's servers, and relevant text is sent to Claude. Use by other people hasn't been tested.
