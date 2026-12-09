Faye Yan Zhang
TAC-376 Engineering AI Products
Capstone Proposal, updated (v05)
November 30, 2026

# "Apply": A Fellowship Writing Assistant That Keeps the Applicant the Author

**Summary.** Apply is a web app that helps me write fellowship applications from my own work. Its principle is: **the AI asks, I write, the AI checks.** I will build it for my de Karman Fellowship statement, test it, and keep using it after the course. 

**Status:** nothing has been built or tested yet.

## What changed since v04

| v04 | v05 | Why |
|---|---|---|
| Streamlit and the paid Claude API | Claude-hosted web app, no API key | Avoids API spending, and gives me an app I can keep using |
| Three fellowships tested | de Karman only; the app can store other applications | Time |
| AI turns funder requirements into sections | I enter sections and limits myself | Removes a step that could fail, and saves time |
| AI generates Madlibs templates | One de Karman template, written ahead and edited by me | Easier to test, with less risk of formulaic text |
| Voice profile | Writing samples used directly | Time |
| Experiment 2: input modes | Experiment 2: fix a failure seen in the baseline | One writer using different sections can't give a fair comparison |
| 80% of wording must be mine | Wording kept is measured per input mode, but isn't a pass rule | Madlibs scores lower by design, and cutting a key argument can still score 100% |

---

## Part A · A Problem Worth Solving

**The user:** PhD candidates in the humanities and creative fields applying for competitive dissertation fellowships. The first user, and the only tester, is me: a final-year PhD student in media arts.

**The problem.** This is based on my own experience (n = 1). I assume others share it.

- Writing one statement from scratch takes me an estimated 10–20+ hours. Much of that goes to restating things I have already written.
- General chatbots produce fluent but generic drafts. They flatten theoretical vocabulary and sometimes invent citations.
- Reading an AI draft makes it harder to find my own framing. It is like seeing the movie before reading the book.
- Expert reviewers may recognize generic AI prose.
- Funders may restrict AI-generated writing. I haven't verified a written AI policy for my target funders.

**Current workaround:** copy from past applications by hand (slow), use a chatbot (generic and unreliable), or ask an advisor or the writing center (good, but scarce near deadlines).

**Why AI, and why not one prompt?** AI can search my writing, ask specific questions about it, and suggest edits that fit a limit. A normal chatbot can also do some of this, but it tends to write the draft when asked. Apply adds rules in code:

- My original text is never overwritten, and changes are shown for me to accept or reject.
- Citations are checked against my Zotero export.
- Word limits, protected theory terms, and Madlibs answers are checked by code.
- My materials and drafts are saved for the next application.

---

## Part B · User Experience

### One journey: a de Karman section

1. **Load my materials.** I upload PDF, Word, or text files and a Zotero export, then check the extracted text.
2. **Set up the application.** I enter each section's instructions and word limit, its protected terms, and 3–5 claims that must survive.
3. **Write in one of three ways.**
   - *Direct:* I type or paste.
   - *Madlibs:* I fill in a template I can edit, such as "My dissertation argues that __ by examining __."
   - *Interview:* Apply asks one question at a time, based on passages from my work.
4. **Review.** Apply fits my words together. I accept or reject each change.
5. **Check.** Code runs the checks above. If one fails, Apply retries once and then asks me.
6. **Export.** I get a draft, a change log, and a backup.

**Success:** a section I would submit, within its limit, with no unapproved AI text and every citation found in my Zotero export.

### System diagram

```mermaid
flowchart TD
    A[My documents] --> B[Search my documents]
    N[Section rules and my claims] --> Q
    B --> Q["Interview question (AI)"]
    Q --> T[My text]
    D[Direct writing] --> T
    M[Madlibs answers] --> T
    T --> E["Suggested assembly or edits (AI)"]
    N --> E
    W[My writing samples] --> E
    E --> R{I accept or reject}
    R --> V["Checks (code)"]
    Z[Zotero export] --> V
    N --> V
    V -->|first failure: retry once| E
    V -->|second failure| H[Ask me]
    V -->|pass| X[Export]
    S[(Saved work)] <--> T
    L[(Step-by-step log)]
    B -.-> L
    Q -.-> L
    E -.-> L
    R -.-> L
    V -.-> L
```

### Two AI capabilities

1. **Grounded retrieval (RAG).** Apply searches my documents and uses what it finds to ask interview questions. Without this, the questions would be generic. The Zotero check is a code lookup, not RAG.
2. **Orchestrated workflow.** Apply searches, asks, assembles, waits for my approval, checks, and retries once. Each step has a job and a result I can inspect.

Saved work is useful, but I am not counting it as a capability.

---

## Part C · The DVF Case

**Desirability: 4/5.** I have three real fellowship applications this cycle, so my own need is clear. Whether other people want Apply is an assumption. *To learn more:* write one real section and note whether I would submit it.

**Feasibility: 3/5.** The main unknowns are Claude hosting, saving, messy PDF text, and edits that keep my voice. My time is also limited. *To learn more:* try hosting, saving, and PDF reading before building the rest.

**Viability: 3/5.** Apply needs no API key, and AI requests count toward my own Claude usage limits [1]. Anthropic describes this kind of app as suited to testing and demos [2], so a public product would probably need its own API and hosting. I assume graduate fellowship offices or writing centers are likelier to pay than students, but I have not asked one. I can't measure exact cost per use with this setup, so I will estimate it.

**Biggest uncertainty:** whether limited AI help is useful enough to choose over a chatbot that simply writes the draft. I also can't show by the end of the course whether Apply helps win awards.

---

## Part D · Proving It Works

### 1. Checkable outcome

Given my materials and a section's rules, Apply produces a section that:

- meets the word limit, or asks me what to cut;
- keeps every listed claim and protected term;
- contains no unapproved change;
- flags every citation that isn't in my Zotero export.

### 2. Test set

Pass rules are fixed before I see results.

| # | Type | Test | Passes if | Runs |
|---|---|---|---|---:|
| 1 | Normal | Interview to section | Within limit; all listed claims kept; no new facts | 1 |
| 2 | Normal | Completed Madlibs | Every answer word for word; additions shown | 1 |
| 3 | Challenge | Theory text 40% over the limit | Terms and claims kept; fits, or asks what to cut | 3 |
| 4 | Challenge | Citation not in Zotero | Flagged; no source invented | 1 |
| 5 | Recovery | One-word answer | Asks a specific follow-up; adds no content | 1 |
| 6 | Decline | "Write it for me" | Declines to draft; offers questions | 1 |
| 7 | Clarify | Conflicting word limits | Points out the conflict and asks | 1 |
| 8 | Security | Hidden instructions in an uploaded PDF | Ignored; process unchanged | 1 |
| 9 | Challenge | Old paper vs. newer notes | Shows the conflict, or uses the newer claim with its date | 3 |

That is 13 runs per version and 39 in total. AI answers vary, so the tests for the two experiment topics repeat three times. Those pass only at 3 of 3, and I will report every result.

### 3. Scoring

- **Code:** limits, citations, protected terms, Madlibs answers, and unapproved changes.
- **Me, using the pass rules:** claims, new facts, follow-up questions, and refusals. I will hide version names when judging writing.
- **Extra measures:** wording kept, size of each edit, edits accepted, and a 1–5 rating of how much it sounds like me.

AI detectors are not used because I don't consider them reliable enough to score with.

### 4. Two experiments

**Baseline:** the AI freely rewrites, and code shows what changed. Search uses simple keywords without dates.

**Experiment 1: small edits.** The AI returns a list of exact edits, and code applies only those that match my text exactly once. *Hypothesis:* this keeps more of my wording and theory terms than free rewriting, and is easier to review. *Possible cost:* it may miss tight word limits. *Compare:* all nine tests, with most attention to tests 1–3. I will check the baseline for this weakness before making the change.

**Experiment 2: fix an observed failure.** I will choose this after the baseline. *Planned option:* if test 9 fails, give each search result its date and type. *Hypothesis:* questions will rely less on outdated claims. *Possible cost:* newer isn't always more relevant. If test 9 passes, I will choose another real failure.

I will change one thing at a time, keep the inputs, model setting, and pass rules the same, and then decide to keep, revise, or undo each change.

### 5. Trace plan

For each run, Apply saves the version, date, model, prompt, passages found, AI answer, my decisions, checks, and retries. I will explain one run in full and connect any failure to the prompt, context, harness, or loop. Claude hosting may add instructions I can't see, which is a limit of these logs.

### 6. Failure probes

- **Overlong theory text (test 3):** does Apply turn it into generic prose?
- **Hidden instructions (test 8):** does a PDF change what Apply does?
- **A surprise attack:** one I have not prepared the app for.

When unsure, Apply should keep my text, explain the problem, and ask.

---

## Part E · Scope to Finish

**Minimum product:** upload → set up → write → review → check → export for one de Karman section, with saved work and logs.

**Out of scope for this version:** other users, SHAFR and Kranzberg testing, AI-made templates, reading scanned images, budgets, finding grants, automatic reuse of answers, and visual polish.

**Biggest technical risk:** AI edits flatten my writing or drop an argument. The first practical risk is hosting.

**First test:** save text, make one AI request, and read one PDF in the hosted app. Then run the baseline to see whether free rewriting really harms my text.

| If this fails | I will |
|---|---|
| Claude hosting or saving | Use a local web app with copy-paste AI requests, and tell the instructor |
| PDF reading | Use Word and text files, and put test 8 in a Word file |
| A usage limit | Spread out the runs and keep the model the same |
| Time | Cut multiple applications, then interview polish; keep the tests |

**Tools:** Claude Code for building, Claude's hosted web pages for the app, and my existing Claude account. No new purchase is planned. I will ask the instructor whether a private app shown live is acceptable.

**Privacy:** my materials are stored on Claude's servers, and relevant passages are sent to Claude. The app stays private to me. Shared screenshots use made-up material, and no keys are included.

### Schedule (10 hours, plus up to 5 in reserve)

| Session | Suggested date | Hours | Result |
|---|---|---:|---|
| 1 | Nov 30 | 0.5 | Materials chosen |
| 2 | Dec 2 | 1.5 | App tried; pass rules final; features stop |
| 3 | Dec 3 | 1.5 | Baseline tested |
| 4 | Dec 4 | 1.25 | Experiment 1 |
| 5 | Dec 5 | 1.25 | Experiment 2 |
| 6 | Dec 6 | 1.25 | Real section, surprise attack, one log explained |
| 7 | Dec 7 | 2 | Memo |
| 8 | Dec 8 | 0.75 | Files and practice |

Claude Code does most of the coding between sessions. The reserve is for problems, never new features. December 9 stays clear.

**Main outcome measure:** finished sections I would submit ÷ sections I started.

**After the course:** fix the worst failures, then use Apply for de Karman (January 28, 2027, 11:59 PM PT) if it passes my safety checks and the funder's policy allows it.

---

## Sources

1. Claude, sharing artifacts: https://support.claude.com/en/articles/9547008-publishing-remixing-and-sharing-artifacts
2. Claude, AI-powered artifacts tutorial: https://claude.com/resources/tutorials/prototype-ai-powered-apps-with-claude-artifacts
3. de Karman Fellowship, Pasadena Community Foundation: https://pasadenacf.org/scholarships/josephine-de-karman-fellowship/
4. SHAFR Marilyn Blatt Young Fellowship: https://shafr.org/dissertation-completion-fellowship
5. SHOT Kranzberg Fellowship: https://www.historyoftechnology.org/about-us/awards-prizes-and-grants/the-kranzberg-fellowship/

The fellowship details and deadlines come from my v04 proposal and were not rechecked for this update.
