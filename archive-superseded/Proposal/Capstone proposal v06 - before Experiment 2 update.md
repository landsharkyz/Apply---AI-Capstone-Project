Faye Yan Zhang
TAC-376 Engineering AI Products
Capstone Proposal, updated to the current application (v06)
November 30, 2026

# "Apply": A Fellowship Writing Assistant That Keeps the Applicant the Author

**Summary.** Apply is a private web app that helps me write fellowship applications from my own work. Its principle is: **the AI asks, I write, the AI checks.** I am building it for my de Karman Fellowship statement and plan to keep using it after the course.

**Status on November 30:** the app works end to end with made-up material. The Baseline is frozen, tested, and judged. Experiment 1 was run and undone by my rule. Experiment 2 isn't chosen. I haven't yet written a real section with it.

## What changed since v05

| v05 | Now | Why |
|---|---|---|
| One prepared Madlibs template | Templates generated from the sources I tick: guidelines, interview, my materials | I wanted templates based on my application and work |
| Separate text for each way of writing | **One draft** per section, with tools beside it that add to it | I found the separate texts confusing |
| Adapting old applications not included | **Adapt old text**: compares an old application with the new requirements | I want it for real applications. It isn't covered by my tests |
| Checks and retry after my review | Checks and one retry **before** my review, then final checks | Problems are caught before I spend time reviewing |
| 9 tests, 39 planned runs | 10 original tests plus 3 harder ones, added after the Baseline looked too easy | 10 of 10 passed, as first judged |
| Dates as the planned Experiment 2 | Not supported | Test 9 noticed the conflict 3 of 3 times without dates |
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
5. **Suggest changes:** I accept, edit, or keep my wording inside the text. *Approve all* takes only small wording and grammar changes.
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
1. **Grounded retrieval (RAG).** Keyword search finds passages from my documents. They shape interview questions, templates, and old-text comparisons. *Suggest changes* doesn't use it; it receives writing samples that I marked.
2. **Orchestrated workflow:** prompt chaining with a verification loop and human approval. Code decides the order, checks results, retries once, and controls what can enter my draft. It is not an orchestrator agent.

Saved drafts, old-text comparison, and quotation checks are useful, but I am not counting them.

---

## Part C · DVF, updated by what I've seen

**Desirability: 4/5 (my earlier score, not yet re-scored).** *Observed:* I asked for features I want for my own applications. *Assumed:* that I would choose Apply over a chatbot for a real one, and that others would too.

**Feasibility: 3/5 (my earlier score, not yet re-scored).** Hosting, saving, uploads, and AI requests work without an API key. More fragile: writing tests that measure what I care about, search with more documents, and a clear interface.

**Viability: 3/5 (my earlier score, not yet re-scored).** AI requests count toward my own Claude usage. The 19 Baseline runs sent about 42,600 characters and received 10,100, roughly $0.09 or more at list prices. That leaves out hidden thinking and hosting instructions. A public product would need its own hosting and API.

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

**Original ten:** 9 of 10 tests and 13 of 14 runs, corrected from 10 and 14. **New three, reported separately:** 2 of 3 tests and 4 of 5 runs, corrected from 3 and 5. `claude-opus-5-5` answered every request. No run needed the retry.

### What the Baseline showed
- **Claude copied wording from the claims list** in 16 of 21 cases when it had to shorten text (tests 3 and 11), and in 0 of 3 in test 1. The log makes copying likely but doesn't prove the cause.
- **Code missed quality problems:** lost ideas (3), copied wording (3, 11), and an added claim (12).
- **Keyword search missed** a passage that used different words (13), and Claude built a question on an unrelated document.
- **My measures missed them too:** "percent my words" was 91–96% where ideas were lost, and my AI phrase list found nothing.
- **Questions worked well** in tests 5, 6, 8, and 9, including declining to draft and ignoring a hidden order.

### Two experiments

**Experiment 1: small edits (tests the workflow). Done; result: Undo.** Copied claims fell from 16 to 9 of 21 (8 was needed); test results didn't change; the meaning count was 13 and 14; and the Baseline sounded more natural to me. A second set, run by accident, copied 4 of 12 claims in test 3 instead of 8, so one set isn't enough. The test inputs, written by Claude Code, already sounded like AI to me, so they couldn't test voice. *The plan was:* Claude returns a list of exact edits, and code applies only those that match my text exactly once. I expect copied claim wording to drop a little. It may miss limits, read choppier, cut whole ideas, or produce edits that don't apply. My decision rule was fixed before coding:
- *Keep* if copied claims fall to 8 or fewer of 21, no claim is added, nothing that passed now fails, my version-hidden voice ratings are lower by less than 0.5 or not at all, and the meaning count is no higher.
- *Undo* if 16 or more are copied, two or more tests newly fail, voice drops by 1 point or more, the meaning count rises by 5 or more, or 9–15 are copied and the writing doesn't improve by at least 0.5 and in most tests.
- *Revise* for a missed limit with improved writing, 9–15 copied with improved writing, and anything not clearly keep or undo. If tests 3 and 11 both miss their limits, nothing else newly fails, and the writing improves, revise wins over undo.
- Full record: `evidence/03 Experiment 1/Experiment 1 card.md`.

**Experiment 2: not chosen yet.** Voice is now the biggest problem, so the options are Baseline rewriting without the claims list in Claude's instructions (tested with my own writing), guided self-editing, or better search. Better search would test RAG, for example by having Claude suggest other words to search for and combining them with keyword search. Embeddings aren't planned, because I found no available way to use them in the hosted page. Another alternative: a second AI that checks meaning.

**Runs:** each version repeats only the tests it compares. Experiment 1 uses 12 original and 5 new runs. Experiment 2 uses 12 and 3, unless the repeats are moved to match its topic before it runs.

### Trace plan
Every run logs its version, model, search results, prompt, answer, checks, retries, and my decisions. One test 3 run is traced step by step in my Baseline Report. Claude's hidden thinking and any hosting instructions can't be seen.

### Failure probes
Done: overlong theory text (3) and hidden instructions (8). Planned: a surprise attack, plus stopping mid-run, losing the connection, a hidden order in the funder's instructions, a very long paper, and restoring a backup.

---

## Part E · Scope to Finish

**Minimum product:** one real de Karman section from materials to export, saved and reopened. *The steps work with made-up text; the real section isn't done.*

**Not in this version:** other users, formal tests of Adapt old text, suggested places, or edits to a single passage, reading scanned images, footnote checks against Zotero, budgets, finding grants, and visual polish.

**Biggest risks now:** edits that keep the limit but lose ideas; search that fails quietly; and judging my own work too generously. I corrected two judgments only after searching the logs.

**Tools:** Claude Code for building and auditing, Claude's hosted pages for the app, and my existing Claude account. I still need to confirm with the instructor that a private, live demonstration and my account fit the rules.

**Privacy:** materials are stored on Claude's servers, and relevant text is sent to Claude. Shared evidence uses made-up material. The backup files and folder 07 stay private.

**AI's role:** Claude Code built the app, drafted tests, questions, and parts of my reports, and audited the logs. I chose the features and the Experiment 1 rules, judged the results, and decide what to keep.

**Main outcome measure:** finished sections I would submit ÷ sections I started. No data yet.

**After the course:** use Apply for de Karman (January 28, 2027, 11:59 PM PT, from v04; not rechecked) only if it passes my safety checks and the funder's policy allows it.

**Details:** [Apply plan](<Apply plan.md>), [Baseline Report](<../reports/Apply - Baseline Report.md>), [Evidence index](../evidence/INDEX.md).

## Sources
1. Claude, sharing artifacts: https://support.claude.com/en/articles/9547008-publishing-remixing-and-sharing-artifacts
2. Claude, AI-powered artifacts tutorial: https://claude.com/resources/tutorials/prototype-ai-powered-apps-with-claude-artifacts
3. de Karman Fellowship: https://pasadenacf.org/scholarships/josephine-de-karman-fellowship/
4. SHAFR Marilyn Blatt Young Fellowship: https://shafr.org/dissertation-completion-fellowship
5. SHOT Kranzberg Fellowship: https://www.historyoftechnology.org/about-us/awards-prizes-and-grants/the-kranzberg-fellowship/

Fellowship details come from v04 and were not rechecked.
