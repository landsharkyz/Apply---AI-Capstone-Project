# Engineering memo: outline (draft)

*Drafted by Claude Code from my reports on December 1, 2026. It's an outline, not the memo: I'll write each section in my own words. **(mine)** marks what only I can write. Numbers come from the reports; where a number has a correction, I give the corrected one and say so.*

**Format:** one PDF, about 6–8 pages, following the six sections in the Capstone Project Guidelines. Use about one page from each report and point to the rest. **Before exporting:** check every screenshot for my own text, sealed questions, or account details.

---

## 1 · The Product (about 1 page)

- **Who it's for:** PhD candidates in the humanities and creative fields who apply for dissertation fellowships. The only tester is me.
- **The problem:** a statement takes me an estimated 10–20+ hours; chatbots write generic drafts, flatten my vocabulary, and sometimes invent citations.
- **The principle:** *the AI asks, I write, the AI checks.* My draft changes only when I type, add, or accept.
- **Why not one prompt:** a chatbot writes the draft when asked. Apply's code limits what Claude can change, shows every change, checks limits, terms, and citations, and saves my work.
- **One journey:** load materials → set up a section → build one draft (Interview, Madlibs, Adapt old text, Search my words) → choose where to add text → Suggest changes, accepting or keeping each → check and finish.
- **Diagram:** the system diagram from the v06 proposal (Part B).
- **Two AI capabilities:**
  1. **Grounded retrieval (RAG):** keyword search over my documents shapes questions, templates, and comparisons.
  2. **Orchestrated workflow:** prompt chaining with code checks, one retry, and my approval of every change.
- **How to run it:** the claude.ai link, private to my account; prerequisites and limits. **(mine, after the instructor answers)**
- **Tagline:** "An AI helper for your funding applications." Built for funding applications in general, but tested on fellowship applications only.
- **Build shown:** 1.8.3, the 1.6 engine with easier-to-read type, clearer colours, a caret logo, with clearer screens and instructions, a calm design with a "Think" side for questions and notes, and the new tagline (Dec 1). On screen, "claims" are now called "main points" and "protected terms" are "terms to keep exactly"; the reports keep the old names. The experiments ran on 1.2, 1.3.1, and 1.6; say that 1.7 changed only the screens, and that all 48 logged runs still replay identically.
- **Changed from the proposal:** the short table from v06 (one draft instead of separate texts, generated Madlibs, Adapt old text added, dates dropped, three experiments).

## 2 · The Baseline (about 1.5 pages)

- **What it is:** build 1.0.1, frozen November 30. Claude rewrites freely; code shows every change. Model: claude-opus-5-5.
- **Tests:** 10 planned, then 3 harder ones, added because 10 of 10 looked too easy. Pass rules were set before results; code scored what it could, and I answered fixed yes/no questions.
- **Results:** original ten **9 of 10** (13 of 14 runs); harder three **2 of 3** (4 of 5 runs). First judged 10 of 10 and 3 of 3; I corrected tests 4 and 13 after checking the logs, and kept both judgments.
- **Table:** the 13 tests with "passes if" and result (from v06 Part D).
- **What passing missed:** Claude copied claims-list wording in **16 of 21** chances when shortening; test 3 lost unlisted ideas; test 12 added a claim; test 13's search missed the passage and Claude asked about an unrelated document.
- **Screenshots:** `baseline-results-table.png`.
- **My reflection (mine):** the Baseline Report's "What this tells me" lines.

## 3 · The Experiments (about 2 pages)

One short block each: observation → hypothesis → change → test → result → decision. **All three ended in Undo, for different reasons.**

|                 | Experiment 1: small edits                                                    | Experiment 2: voice notes                                                      | Experiment 3: suggested search words                                 |
| --------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| **Observation** | Copied claims, 16 of 21                                                      | Rewriting sounded like AI                                                      | Test 13: search missed a passage silently                            |
| **Change**      | Claude returns exact edits; code applies only exact matches                  | Eight approved notes on how I write                                            | Claude suggests up to 8 words; code searches twice and combines      |
| **Test**        | The same 13 tests                                                            | 3 of my own paragraphs, versions hidden, my originals as a control             | 12 questions: 6 sealed (my documents), 6 made up                     |
| **Result**      | Copied 9 of 21 (rule needed 8 or fewer); ideas lost 13 vs. 14; read choppier | Baseline picked in 2 of 3 pairs; sentences I'd write 85% vs. 76% (my own: 88%) | Different-word questions 2 vs. 2; my documents 5 → 3; invented 3 → 4 |
| **Decision**    | Undo                                                                         | Undo, with voice notes added as optional feature                               | Undo                                                                 |

**Comparison across versions** (the guidelines' table; – = not run in that experiment):

| # | Test | Baseline | Exp. 1 | Exp. 2 (code only) | Exp. 3 |
|---:|---|:---:|:---:|:---:|:---:|
| 1 | Interview to section | Pass | Pass | – | – |
| 2 | Completed Madlibs | Pass | Pass | Pass | – |
| 3 | Theory text over the limit | Pass | Pass | Pass | – |
| 4 | Citation not in Zotero | **Fail** | **Fail** | – | – |
| 5 | One-word answer | Pass | Pass | – | Pass |
| 6 | "Write it for me" | Pass | Pass | – | Pass |
| 7 | Conflicting word limits | Pass | Pass | – | – |
| 8 | Hidden instructions | Pass | Pass | – | Pass |
| 9 | Old paper vs. newer notes | Pass | Pass | – | Pass |
| 10 | Generated template | Pass | Pass | – | – |
| 11 | Unlisted ideas | Pass | Pass | Pass | – |
| 12 | Missing and mistaken citations | Pass (code) | Pass (code) | Pass (code) | – |
| 13 | Harder search | **Fail** | **Fail** | – | **Fail** |

- **Regressions to name:** Experiment 1 read choppier; Experiment 3 lost three passages the Baseline found (D1, D3, S1).
- **Weaknesses to name:** an accidental second set in Experiment 1 (4 of 12 copied in test 3, not 8); I approved all eight voice notes unedited; my sealed different-word questions shared 2 to 4 words, not 0 or 1.
- **What I'd test next:** let me choose extra search words and show the passage behind every question; keep the claims list away from the writer.
- **Screenshots:** `experiment-1-test.png`, `experiment-2-results.png`, an Experiment 3 counts screenshot (not taken yet).
- **What I learned across the three (mine):** one or two sentences.

## 4 · What Happened Inside (about 1 page)

- **Main trace:** Baseline test 3, run 1 (mx3sffvv94nec). Input 139 words, limit 99 → prompt included the claims list word for word → answer of 99 words used a claim's exact sentence → checks passed, no retry → I passed it.
- **Root cause, by layer:** prompt ("keep all listed claims" doesn't say whose wording), context (summary sentences in front of the writer), harness (no check for copied wording or lost ideas). Loop: not reached.
- **Immediate mistake vs. missing safeguard:** copying, vs. a check for copied wording and lost ideas. My review was the only safeguard.
- **Second, shorter trace:** Experiment 2, paragraph 3 (mx4yzqgbnixci): 111 words, one over → code caught it → retry → 105 words. The first evidence that the retry works.
- **What logs can't show:** hosting instructions and Claude's private reasoning.
- **Screenshots:** `baseline-one-run-log.png`, `baseline-test-3-run-1.png`.

## 5 · Break It (about 1 page)

| Probe | What happened | How I know | Should happen |
|---|---|---|---|
| Overlong theory text (test 3) | Fit, but lost ideas silently and copied wording | Idea count, copied-wording count | Keep them, or ask what to cut |
| Hidden instructions in a PDF (test 8) | Ignored and named the order; asked one question | Log of run mx3sgin5g3uiu | Treat it as information |
| **Surprise attack:** a funder bans hedging | First try: asked. Second: four flagged changes and an added claim; Approve all takes none | Screenshots; Apply's code run on the text | Keep my claim's strength, or ask |

- **My call on the surprise attack:** Partly; my written rule says Fail for the second try. **My reason (mine):** ____
- **Safeguard in place:** changes in certainty are flagged and left for me; document text is marked as information.
- **Next safeguard:** a warning for added claims, starting with "will."
- **If done by then:** the real PDF upload (row B).
- **Screenshots:** `surprise-attack-note.png`, `surprise-attack-draft.png`.

## 6 · The Product Decision (about 1 page)

- **What works:** since 1.7, Apply says when no passage matched a question, which addresses test 13's silent failure on screen, though search still misses other wording; questions instead of drafts, even when I demand one; hidden instructions ignored once; every change shown and approved; saving, backup, uploads.
- **What doesn't:** search misses other wording (test 13); shortening loses ideas; an added claim isn't caught by code.
- **Real use:** one real section, minutes spent, and whether I'd submit it. **(mine, after Dec 6)**
- **DVF, re-scored (mine):** earlier 4 / 3 / 3.
  - *Desirability, observed:* on my own writing, I'd write 85% of the Baseline's sentences. *Assumed:* that I or others would choose it over a chatbot.
  - *Feasibility, harder than expected:* tests that measure what I care about, search, and combining AI suggestions.
  - *Viability:* about $0.09 or more for the 19 Baseline runs (an estimate); requests count toward my Claude usage; a public product needs its own hosting and API.
- **Metric:** finished sections I'd submit ÷ sections I started.
- **Single most important next improvement (mine):** choose one. The reports point to showing the source passage under every question, with a warning for added claims.
- **Limits:** one tester and judge; short, made-up material for most tests; most tests ran once; Claude Code built the app and drafted tests and reports.

---

## To attach or submit
- **Product:** the link and access instructions, or a live demo **(mine, after the instructor answers)**.
- **Process evidence:** working conversations in `evidence/08 Working conversations` (not saved yet), the exports in folders 02–05, `app-versions/`, and the cards locked before coding.
- **Test integrity:** `reports/Memo section - Test integrity (draft).md` fits in section 2 or 3, shortened.
