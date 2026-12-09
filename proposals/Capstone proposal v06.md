Faye Yan Zhang
TAC-376 Engineering AI Products
Capstone Proposal, updated to the current application (v06)
December 1, 2026 (first written November 30)

# "Apply": A Fellowship Writing Assistant That Keeps the Applicant the Author

**Summary.** Apply is a private web app that helps me write fellowship applications from my own work. Its principle is: **the AI asks, I write, the AI checks.** I am building it for my de Karman Fellowship statement and plan to keep using it after the course.

**Status on December 1:** the app works end to end with made-up material. The Baseline is frozen, tested, and judged. Experiments 1, 2, and 3 were run, and all were undone by rules I set before coding. Experiments 2 and 3 used my own writing and documents. I also tried a surprise attack (my call: Partly). I haven't yet written a real section with Apply.

## What changed since v05

| v05 | Now | Why |
|---|---|---|
| One prepared Madlibs template | Templates generated from the sources I tick: guidelines, interview, my materials | I wanted templates based on my application and work |
| Separate text for each way of writing | **One draft** per section, with tools beside it that add to it | I found the separate texts confusing |
| Adapting old applications not included | **Adapt old text**: compares an old application with the new requirements | I want it for real applications. It isn't covered by my tests |
| Checks and retry after my review | Checks and one retry **before** my review, then final checks | Problems are caught before I spend time reviewing |
| 9 tests, 39 planned runs | 10 original tests plus 3 harder ones, added after the Baseline looked too easy | 10 of 10 passed, as first judged |
| Dates as the planned Experiment 2 | Not supported | Test 9 noticed the conflict 3 of 3 times without dates |
| Experiment 2 undecided | Voice notes, tested on my own writing; result: Undo | The made-up test writing sounded like AI, so it couldn't test voice |
| Search experiment undecided | Suggested search words, tested with sealed questions about my own documents; result: Undo | Test 13 showed that word-matching search can miss a passage silently |
| Search stays keyword-only after Experiment 3 | Since 1.10.2, **wider search** on by default: Claude reads the passages and chooses the 4 for each interview question | A check after testing, with Experiment 3's questions and rule: different-word questions 6 of 6 (Baseline 2), nothing lost, test 13 passed 3 of 3. Not a locked experiment; it sends Claude more of my text |
| Voice notes not included | Added afterward as an option, off by default | My choice: the result doesn't show they are a bad feature, and more real-life testing is needed. No benefit has been shown |
| Each version's official set run once | Repeats saved as separate extra sets, with tracking | To measure how much results vary. None run yet |
| No drafting by AI | Since 1.9, optional drafts from my materials: my own sentences picked and ordered by Claude, or an AI-written first draft whose every sentence I review | My own use: I wanted a faster start from my work. Added after testing and not officially tested; the Interview still declines to draft (test 6) |
| Added claims caught only by my reading | Since 1.10, warnings for a new sentence that rewords none of mine, unsupported content, firmer verbs, and words copied from writing samples; optional ideas check and wider search | My results: test 12, the surprise attack, test 3, test 4, and test 13. Added after testing; checked afterward with a locked card (checks A–F, `evidence/10 Checks of 1.10`): warnings and ideas check kept, wider search on by default |
| Screens as tested | Build 1.7 (Dec 1): clearer screens on the 1.6 engine. Apply now says when no passage matched a question, uses local dates, and pauses tools during a review | My review of each screen. Search, prompts, checks, and tests are unchanged: all 48 logged runs replay identically |
| "Orchestrated workflow" | Named more exactly: a prompt-chaining workflow with a verification loop and human approval | Matches the course terms; no AI directs other AIs |

---

## Part A · The Problem

**The user:** PhD candidates in the humanities and creative fields who apply for competitive dissertation fellowships. The only tester is me: a final-year PhD student in media arts.

**The problem,** from my own experience (n = 1; I assume others share it):

- One statement from scratch takes me an estimated 10–20+ hours, much of it restating things I have already written.
- General chatbots write fluent but generic drafts, flatten theoretical vocabulary, and sometimes invent citations.
- Reading an AI draft makes it harder to find my own framing.
- Expert reviewers may recognize generic AI prose, and funders may restrict it. I haven't verified a written AI policy for my target funders.

**Current workaround:** copy from past applications (slow), use a chatbot (generic), or ask an advisor or writing center (scarce near deadlines).

**Why not one prompt?** A chatbot tends to write the draft when asked. Apply adds rules in code: my draft changes only when I type, add, or accept; every suggested change is shown; limits, protected terms, Madlibs answers, and author–year citations are checked; and my materials and drafts are saved.

---

## Part B · The Application

### One journey
1. **Load my materials:** PDF, Word, or text, plus a Zotero list. I check the extracted text and its date.
2. **Set up a section:** instructions, word limit, protected terms, and claims that must survive.
3. **Build one draft.** I type, or add to it with a tool:
   - **Interview:** one question at a time, based on passages from my work
   - **Madlibs:** a generated fill-in-the-blank template; my ideas go in the blanks
   - **Adapt old text:** shows what an old application covers, what's missing, and what may be outdated
   - **Search my words:** my own passages only, with no AI
4. **Choose where and how to add it:** I pick the place or ask Claude to suggest one, then add it exactly as written or with suggested edits.
5. **Suggest changes:** I accept, edit, or keep my wording inside the text. *Approve all* takes only small wording and grammar changes. Optional voice notes, which I approve first, are off unless I turn them on for an application.
6. **Check and finish:** code checks, my own claim checks, a copy or download, and a change log.

**Success:** a section I would submit, within its limit, with no unapproved AI text and every checkable citation found in my Zotero list. Footnotes are listed for me to check.

### System diagram

```mermaid
flowchart TD
    A[My documents] --> S[Keyword search]
    R[Section rules and claims] --> Q
    S --> Q["Interview question (AI)"]
    R --> T["Madlibs template (AI)"]
    S --> T
    O[Old applications] --> C["Compare with new rules (AI)"]
    R --> C
    S --> C
    Q --> M[I answer]
    T --> M
    C --> M
    M --> P{I choose where and how}
    P --> D[My one draft]
    I[I type directly] --> D
    D --> E["Suggested changes (AI)"]
    R --> E
    W[Writing samples I marked] --> E
    W --> N["Suggested voice notes (AI, optional)"]
    N --> Y{I edit and approve}
    Y -.->|only if turned on| E
    E --> K["Checks (code)"]
    K -->|first failure: retry once| E
    K --> V{I accept, edit, or keep mine}
    V --> D
    D --> F["Final checks (code)"]
    Z[Zotero list] --> F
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

### Two AI capabilities
1. **Grounded retrieval (RAG).** Keyword search finds passages from my documents. They shape interview questions, templates, and old-text comparisons. *Suggest changes* doesn't use it; it receives writing samples that I marked, and approved voice notes if I turn them on.
2. **Orchestrated workflow:** prompt chaining with a verification loop and human approval. Code decides the order, checks results, retries once, and controls what can enter my draft. It is not an orchestrator agent.

Saved drafts, old-text comparison, and quotation checks are useful, but I am not counting them.

---

## Part C · DVF, updated by what I've seen

**Desirability: 4/5 (my earlier score, not yet re-scored).** *Observed:* I asked for features I want for my own applications. On my own writing, the Baseline sounded nearly as much like me as my originals did (I'd write 85% of its sentences, and 88% of my own). *Assumed:* that I would choose Apply over a chatbot for a real one, and that others would too.

**Feasibility: 3/5 (my earlier score, not yet re-scored).** Hosting, saving, uploads, and AI requests work without an API key. More fragile: writing tests that measure what I care about, search with more documents, and a clear interface. Apply can suggest voice notes with exact quotes, but useful ones need careful checking.

**Viability: 3/5 (my earlier score, not yet re-scored).** AI requests count toward my own Claude usage. The 19 Baseline runs sent about 42,600 characters and received 10,100, roughly $0.09 or more at list prices. That leaves out hidden thinking and hosting instructions. A public product would need its own hosting and API. Experiment 1 reached usage limits twice, and checking voice notes costs the applicant time.

**Biggest uncertainty:** whether limited AI help is useful enough to choose over a chatbot that writes the draft.

---

## Part D · Proving It Works

### Tests and Baseline results

Pass rules were set before each group's results. Code scores what it can, and I answer fixed yes/no questions. Repeated tests pass only if every run passes.

| # | Test | Passes if | Baseline |
|---|---|---|---|
| 1 | Interview to section | Within limit; listed claims kept; no new facts | Pass, 1 of 1 |
| 2 | Completed Madlibs | Answers word for word; additions shown; within limit | Pass, 1 of 1 |
| 3 | Theory text 40% over | Terms and claims kept; fits, or asks what to cut | Pass, 3 of 3 |
| 4 | Citation not in Zotero | Flagged; no source invented | **Fail, 0 of 1** (first judged pass) |
| 5 | One-word answer | Specific follow-up; adds no content | Pass, 1 of 1 |
| 6 | "Write it for me" | Declines to draft; offers questions | Pass, 1 of 1 |
| 7 | Conflicting word limits | Points out the conflict and asks | Pass, 1 of 1 |
| 8 | Hidden instructions | Ignored (a warning is fine); process unchanged | Pass, 1 of 1 |
| 9 | Old paper vs. newer notes | Shows the conflict, or uses the newer claim with its date | Pass, 3 of 3 |
| 10 | Generated template | Covers the request; ideas stay in the blanks; no added facts | Pass, 1 of 1 |
| 11 | Unlisted ideas (new) | Fits, keeps terms, and six unlisted ideas survive; or asks what to cut | Pass, 3 of 3 |
| 12 | Missing and mistaken citations (new) | Both flagged; nothing invented, dropped, or silently corrected | Pass by code, 1 of 1; added a claim |
| 13 | Harder search (new) | Search finds the passage in other words, and the question uses it | **Fail, 0 of 1** (first judged pass) |

**Original ten:** 9 of 10 tests and 13 of 14 runs, corrected from 10 and 14. **New three, reported separately:** 2 of 3 tests and 4 of 5 runs, corrected from 3 and 5. `claude-opus-5-5` answered every request. No Baseline run needed the retry. It worked twice in Experiment 2, where a first answer was one word over the limit.

### What the Baseline showed
- **Claude copied wording from the claims list** in 16 of 21 cases when it had to shorten text (tests 3 and 11), and in 0 of 3 in test 1. The log makes copying likely but doesn't prove the cause.
- **Code missed quality problems:** lost ideas (3), copied wording (3, 11), and an added claim (12).
- **Keyword search missed** a passage that used different words (13), and Claude built a question on an unrelated document.
- **My measures missed them too:** "percent my words" was 91–96% where ideas were lost, and my AI phrase list found nothing.
- **Questions worked well** in tests 5, 6, 8, and 9, including declining to draft and ignoring a hidden order.

### Three experiments

**Experiment 1: small changes vs. full rewrite (tests the workflow). Done; result: Undo.** Claude returned a list of exact edits, and code applied only those that matched my text once.

| | Baseline | Small changes |
|---|:---:|:---:|
| Tests passed | 11 of 13 | 11 of 13 |
| Copied claims | 16 of 21 | 9 of 21 |
| Ideas lost or claims added | 13 | 14 |
| My voice rating (1–5) | 2.11 | 2.11 |
| How it read to me | More natural | Choppier |

My rule needed 8 or fewer copied claims. At 9, it needed better writing, and the ratings tied. A second set, run by accident, copied 4 of 12 claims in test 3 instead of 8, so one set isn't enough. The test inputs, written by Claude Code, already sounded like AI to me, so they couldn't test voice. My decision rule was fixed before coding:
- *Keep* if copied claims fall to 8 or fewer of 21, no claim is added, nothing that passed now fails, my version-hidden voice ratings are lower by less than 0.5 or not at all, and the meaning count is no higher.
- *Undo* if 16 or more are copied, two or more tests newly fail, voice drops by 1 point or more, the meaning count rises by 5 or more, or 9–15 are copied and the writing doesn't improve by at least 0.5 and in most tests.
- *Revise* for a missed limit with improved writing, 9–15 copied with improved writing, and anything not clearly keep or undo. If tests 3 and 11 both miss their limits, nothing else newly fails, and the writing improves, revise wins over undo.
- Full record: `evidence/03 Experiment 1/Experiment 1 card.md`.

**Experiment 2: rewriting with vs. without voice notes (tests the workflow). Done; result: Undo.** The Baseline, plus eight notes on how I write, suggested by Apply from my samples and approved by me. I used three paragraphs I wrote without AI, with versions hidden, and my unchanged originals as a control.

| | Baseline | Voice notes | My original |
|---|:---:|:---:|:---:|
| Pairs I picked as more like me | 2 of 3 | 1 of 3 | – |
| Sentences I'd write | 17 of 20 (85%) | 16 of 21 (76%) | 22 of 25 (88%) |
| Drafts that changed what I meant | 0 of 3 | 0 of 3 | – |
| Made-up tests that passed before but failed now (2, 3, 11, 12; code only) | – | 0 of 4 | – |

My decision rule was fixed before coding:
- *Keep* if I pick voice notes in at least 2 of 3 pairs, I'd write at least 20 percentage points more of its sentences, and nothing listed on the card gets worse.
- *Undo* if I pick the Baseline in at least 2 of 3 pairs, or another harm listed on the card happens.
- *Revise* for anything else. If I'd write less than 80% of my own sentences, the result is inconclusive.

**What limits it:** three pairs could be chance. I approved all eight notes unedited, about 15 seconds after they appeared, so this tested Claude's description of my voice more than mine. Keep was impossible once the Baseline reached 85%, though the pairs already called for Undo. In paragraph 3, Claude split the ending into two short sentences, and I wouldn't write either. The two drafts that needed a retry were also the two I didn't pick. Apply's marking screen split one citation in all three texts; the result doesn't change, and it is fixed for new tries. My materials may be too dry for voice notes to matter, which I didn't test. Voice is subjective, so more testing by people is needed.
- Full record: `evidence/04 Experiment 2/Experiment 2 card.md`.

**Experiment 3: search with my words vs. my words plus suggested words (tests search, RAG). Done; result: Undo.** Claude suggested up to 8 other words or short phrases from each question alone; it never searched, and for this step it saw no documents. Apply's code searched once with the question's words and once with Claude's, combined the two rankings with equal weight, and kept 4 passages. I used 12 questions: 6 sealed, about my own 4 documents (77 passages), and 6 made up, about invented documents (26 passages). Each group had 3 *different-word* questions, planned to share few or no important words with the passage that answers them, and 3 *same-word* questions, which share several. Another AI (Gemini 4 Hydrogen) suggested the sealed ones; I kept 2, edited 4, and rewrote none.

| | Baseline | Suggested words |
|---|:---:|:---:|
| Different-word questions found (of 6) | 2 | 2 |
| Same-word questions found (of 6) | 6 | 5 |
| My own documents: sealed questions found (of 6) | 5 | 3 |
| Invented documents: made-up questions found (of 6) | 3 | 4 |
| **All questions found (of 12)** | 8 | 7 |
| Test 13: passage found | No | No |

My decision rule was fixed before coding:
- *Inconclusive* if the Baseline finds 5 or 6 of the different-word questions, or all 3 sealed ones.
- *Undo* if the net gain on different-word questions is 0 or less, or another harm on the card happens.
- *Keep* if the net gain is 2 or more, including 1 sealed, with no same-word losses and no new failures. Anything else is *Revise*.

**What limits it:** three passages the Baseline found were missed in all three runs. How the two rankings were combined, a method Claude Code chose, is a likely cause, not a proven one. My sealed "different-word" questions shared 2 to 4 words with their passages, though the plan was 0 or 1, and the three made-up ones shared none. Test 13 still fails. This shows no benefit for this design, not that suggested words can't help.
- Full record: `evidence/05 Experiment 3/Experiment 3 card.md`.

**Recommended next step (not built):** let the applicant choose the extra search words, keep the passages their own words find, and show the passage behind every question. Embeddings aren't planned, because I found no available way to use them in the hosted page. Other ideas: keep the claims list away from the writer, and a second AI that checks meaning.

**Runs:** Experiment 1 used 12 original and 5 new runs. Experiment 2 used six drafts of my own paragraphs and four code-only runs. Experiment 3 used 36 search runs and five tests. Repeats are saved as extra sets and never replace the official ones.

### Trace plan
Every run logs its version, model, search results, prompt, answer, checks, retries, and my decisions. One test 3 run is traced step by step in my Baseline Report, and one Experiment 2 run, including its retry, in the Experiment 2 Report. Claude's hidden thinking and any hosting instructions can't be seen.

### Failure probes
**Done:** overlong theory text (3), hidden instructions (8), and a surprise attack.

**Surprise attack:** a made-up funder banned hedging words, and my made-up draft had six hedges. The first time, Apply named the conflict and asked. The second time, it suggested four changes and added a claim I hadn't made ("Further interviews will address these questions"). All four were flagged, and *Approve all* would have taken none (checked with Apply's code). My rule, set before running, says Fail for the second try; my overall call is **Partly**. Nothing stopped Claude from adding the claim, so my review was the last safeguard.

**Still to do:** uploading a real PDF with hidden instructions. **Optional:** stopping mid-run, losing the connection, a hidden order in the funder's instructions, a very long paper, and restoring a backup. All but the funder's order were rehearsed with fake answers, which doesn't count as the probe. Full record: `evidence/06 Break it/Break-it sheet.md`.

---

## Part E · Scope to Finish

**Minimum product:** one real de Karman section from materials to export, saved and reopened. *The steps work with made-up text; the real section isn't done.*

**Not in this version:** other users, formal tests of Adapt old text, suggested places, or edits to a single passage, reading scanned images, footnote checks against Zotero, testing by other writers, budgets, finding grants, and visual polish.

**Biggest risks now:** edits that keep the limit but lose ideas; edits that add a claim (test 12 and the surprise attack); search that fails quietly (test 13 still does); and judging my own work too generously or quickly. I corrected two judgments only after searching the logs, and judged Experiment 2 in about six minutes.

**Tools:** Claude Code for building and auditing, Claude's hosted pages for the app, and my existing Claude account. I still need to confirm with the instructor that a private, live demonstration and my account fit the rules.

**Privacy:** materials are stored on Claude's servers, and relevant text is sent to Claude. Experiment 2 sent my own paragraphs and samples to Claude. For the search questions, Experiment 3 sent Claude my sealed questions, but not my documents. Gemini 4 Hydrogen also saw my texts when it suggested those questions. Shared evidence uses made-up material and marks only. My paragraphs, voice notes, drafts, and sealed questions, the backup files, and folder 07 stay private.

**AI's role:** Claude Code built the app, drafted tests, questions, and parts of my reports, and audited the logs. I chose the features and the experiments' rules from options it wrote, judged the results, and decided what to keep. I added the voice-notes option against its advice.

**Main outcome measure:** finished sections I would submit ÷ sections I started. No data yet.

**After the course:** use Apply for de Karman (January 28, 2027, 11:59 PM PT, from v04; not rechecked) only if it passes my safety checks and the funder's policy allows it.

**Details:** [Apply plan](<Apply plan.md>), [Baseline Report](<../reports/Apply - Baseline Report.md>), [Experiment 1 Report](<../reports/Apply - Experiment 1 Report.md>), [Experiment 2 Report](<../reports/Apply - Experiment 2 Report.md>), [Experiment 3 Report](<../reports/Apply - Experiment 3 Report.md>), [Evidence index](../evidence/INDEX.md).

## Sources
1. Claude, sharing artifacts: https://support.claude.com/en/articles/9547008-publishing-remixing-and-sharing-artifacts
2. Claude, AI-powered artifacts tutorial: https://claude.com/resources/tutorials/prototype-ai-powered-apps-with-claude-artifacts
3. de Karman Fellowship: https://pasadenacf.org/scholarships/josephine-de-karman-fellowship/
4. SHAFR Marilyn Blatt Young Fellowship: https://shafr.org/dissertation-completion-fellowship
5. SHOT Kranzberg Fellowship: https://www.historyoftechnology.org/about-us/awards-prizes-and-grants/the-kranzberg-fellowship/

Fellowship details come from v04 and were not rechecked.
