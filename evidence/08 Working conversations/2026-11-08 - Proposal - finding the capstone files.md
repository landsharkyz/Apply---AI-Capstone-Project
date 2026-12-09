# Proposal - finding the capstone files

*Exported from Claude Code. Your messages and Claude's visible replies only; tool output and hidden reasoning are left out. Email addresses, keys, long strings and home-folder paths are replaced automatically.*

## You · 2026-11-08 01:36 UTC

~/Library/CloudStorage/OneDrive-Personal/Obsidian\ Vault/TAC\ 376\ Engineering\ AI\ Products find capstone proposal v02. it is a draft of a proposal for an AI product for TAC 376 Engineering AI Products. Help me improve the proposal and product idea. ask questions to clarify. propose a plan.

**Claude** · 2026-11-08 01:36 UTC

*(Bash: Find capstone proposal files)*

**Claude** · 2026-11-08 01:36 UTC

*(Bash: Read proposal, guidelines, and related notes)*

**Claude** · 2026-11-08 01:36 UTC

*(Read)*

**Claude** · 2026-11-08 01:37 UTC

I read v02 alongside the proposal guidelines, the capstone brief, and your v01 notes. The core insight is strong and unusual: AI output crowds out your own ideas, and expert reviewers can spot generic prose. Most grant-AI tools try to write faster. Yours tries to protect authorship. But v02 has some contradictions a grader will catch.

## Main issues

**1. The synthesis step contradicts the main promise.**
The proposal says the final document is "written entirely in [the user's] own voice." But the Synthesis Module turns chat transcripts into "formal prose," which means AI writes the final text. That brings back the slop problem the product exists to avoid. You name this as your biggest risk, which is good. The fix belongs in the product design, though, not only in a prompt. One option is "AI asks, you write, AI checks": the AI never writes new sentences. It interviews you, pulls your own sentences out of the transcript, and suggests connecting words that you approve. The other option is a tightly limited rewrite that uses your writing samples as a style guide. Which you pick changes the architecture, the experiments and the metrics.

**2. Citations have no source.**
"Zero hallucinated citations" can't be guaranteed without something to check against. Nothing in the system retrieves from your bibliography or notes. Adding **grounded retrieval (RAG) over your own material** (past grants, papers, notes, bibliography) fixes this. It also gives the past writing samples a job; right now you upload them and nothing uses them.

**3. "Persistent memory" is weak as written.**
Tracking which sections are done and remembering the chat within one session is ordinary app state. The graders want reuse across sessions. A strong version is a **project dossier** that lasts across applications. You describe your project once, and each new grant (a different funder, word limit or set of review criteria) reuses it. That is also the real time-saver, because academics send the same project to many funders. It makes the viability case much stronger too.

**4. Your capability options.** Pick two:
- RAG over your own material, plus an orchestrated workflow (parse guidelines → scaffold → interview → assemble → verify). This is the most natural fit.
- Or the orchestrated workflow plus the cross-application dossier as persistent memory.
- I'd consider adding a **"reviewer simulation" step** to the workflow. It scores the draft against the funder's own published review criteria. Those criteria come from the guidelines, so the step is checkable and adds value a single chatbot prompt can't.

**5. Framing around AI detectors.**
"Must clear AI detectors" can read as a detection-evasion tool, and detectors are unreliable as a metric. I'd reframe it as **authentic authorship and funder compliance**. Some funders now limit AI-generated applications. I believe NIH announced a policy like this in 2025, but please check it before citing it. A product that keeps you as the author is a feature, not a workaround.

**6. The DVF scores (5/4/4) have no evidence.**
The guidelines say an unsupported 5/5 counts against you. Currently the evidence is you (one user), so label it that way. Add 3–5 short conversations with colleagues, and name existing tools you'd compete with or differ from (I believe Grantable and Instrumentl are two, but check). Feasibility is probably about 3: voice preservation is a genuinely open problem.

**7. The eval plan is thin where it matters most (25 points).**
- None of the 8 cases defines acceptable behavior, which the rubric requires.
- "Sounds like AI" on a 1–5 scale is too subjective. Use checks a program can run instead:
  - **Direct-input retention:** the share of text you typed that survives unchanged.
  - **Citation grounding:** every citation must match an entry in your bibliography.
  - **Coverage:** every required section is present and within its word limit.
  - **Slop-phrase count:** stock AI phrases like "delve" or "rich tapestry."
  - **Voice match:** a blind test where an AI judge decides which text matches your samples.
- Experiment 1's hypothesis is nearly guaranteed: if you just paste in your own text, of course it's preserved. A better comparison is: rewriting from scratch, versus pulling your own sentences, versus a rewrite guided by your writing samples. Measure retention, voice match and slop count for each.
- Experiment 2 needs a measurable outcome, such as how many usable, specific sentences each interview produces. It also needs simulated users so you can run it more than a few times.
- Challenge 2 (budget via chat) conflicts with "complex budget generation" being out of scope.
- The free-tool plan has no fallback if you hit a usage limit.

## Questions for you

1. **Which real grant will you demo?** Ideally one you're actually applying to, with published guidelines and review criteria. A real target makes every test concrete.
2. **Should the AI ever write new sentences?** Strict (AI only asks, pulls your words and checks) or a limited rewrite (voice-matched, every change flagged)? This is the biggest design decision.
3. **What do you have for the knowledge base?** For example past applications, papers, a Zotero bibliography, or project notes.
4. **Who besides you could test it?** Even 2–3 colleagues would turn "assumption" into evidence.
5. **How are you building it?** Will you code it (Python with Streamlit is fine), or use no-code tools? And which free model access do you have, such as the Gemini free tier, Groq or a student credit?
6. **Are you working solo, and when is the proposal due?**

## Proposed plan

1. **Settle the core decisions** (questions 1–3). Then rewrite Parts A–B around the "AI asks, you write, AI checks" idea, with an updated system diagram.
2. **Re-pick the two capabilities.** My recommendation is RAG over your own material plus the orchestrated workflow with a verification step. The dossier and reviewer simulation are optional extras.
3. **Run the first experiment now, before submitting.** Take one real paragraph and one mock interview, try two synthesis approaches in a free model playground, and screenshot the results. The guidelines give credit for real feasibility evidence.
4. **Rewrite Part C** with labeled assumptions, the colleague conversations and a comparison with existing tools. Scores will probably land around 4 / 3 / 3.
5. **Rebuild Part D** as a table with columns for case, input, expected behavior and check. Use the measurable checks above, the revised experiments and a concrete failure probe (for example, a hidden instruction inside an uploaded guideline PDF).
6. **Tighten Part E:** one grant and one section journey, a fallback model if free limits run out, and no budget work.
7. **Produce v03** in your vault, next to v02 so v02 stays intact, then format it for the PDF.

If you answer the questions, I'll start on v03. Or tell me to go ahead with my recommended defaults: strict mode, RAG plus the orchestrated workflow, and a placeholder grant.

## You · 2026-11-08 01:43 UTC

1. The Josephine de Karman Trust Fellowship is a start, since I will be applying for it by January 27, 2027 this coming year. 2. The AI can do limited rewrite as long as the voice matches and every chagne is flagged. 3. I have past applications, papers, Zotero, and project notes; 4. For now I am the only tester (since we only have 2-3 weeks to build this) but my colleagues could test in the future. 5. Give me your recommendations for building it with Claude. 6. Working solo. Proposal due in two days. Project due in about 3 weeks.

**Claude** · 2026-11-08 01:43 UTC

*(ToolSearch)*

**Claude** · 2026-11-08 01:43 UTC

*(Skill)*

**Claude** · 2026-11-08 01:43 UTC

*(WebSearch)*

**Claude** · 2026-11-08 01:43 UTC

*(ToolSearch)*

**Claude** · 2026-11-08 01:43 UTC

*(WebFetch)*

## You · 2026-11-08 01:44 UTC

but keep my answers in mind

**Claude** · 2026-11-08 01:45 UTC

*(Write)*

**Claude** · 2026-11-08 01:45 UTC

*(WebSearch)*

**Claude** · 2026-11-08 01:45 UTC

*(WebSearch)*

**Claude** · 2026-11-08 01:45 UTC

*(Edit)*

**Claude** · 2026-11-08 01:45 UTC

*(Edit)*

**Claude** · 2026-11-08 01:46 UTC

*(Edit)*

**Claude** · 2026-11-08 01:46 UTC

*(Edit)*

**Claude** · 2026-11-08 01:46 UTC

*(Edit)*

**Claude** · 2026-11-08 01:46 UTC

*(Edit)*

**Claude** · 2026-11-08 01:46 UTC

*(Write)*

**Claude** · 2026-11-08 01:46 UTC

*(Bash: Add memory index entry)*

**Claude** · 2026-11-08 01:46 UTC

I wrote **`Capstone proposal v03.md`** in your vault, next to v02, which is unchanged. It's built around your answers and the three fellowships.

## What changed from v02

- **New core idea: "AI asks, you write, AI checks."** The AI interviews you, drafts from your own words, and may make only limited edits that match your voice. Each edit shows up as a flagged change you accept or reject.
- **Two capabilities:**
  - **Search over your own material:** past applications, papers, Zotero and notes. This feeds the interview questions, a voice profile and the citation check.
  - **A multi-step workflow with a verification step:** read the requirements → build the outline → interview → assemble → verify, looping back if a check fails.
- **The three fellowships are now your test set.** Each has a different format:

| Fellowship | Writing required | What it tests |
|---|---|---|
| **de Karman** | Statement; the full list of materials is only in the PCF portal | Main end-to-end demo |
| **SHAFR Marilyn Blatt Young** | 1-page letter + 3 double-spaced pages | **Page** limits instead of word limits; topic-fit and membership warnings |
| **SHOT Kranzberg** | 750–1,250-word abstract | A **minimum** as well as a maximum length |

  Writing a whole new application for Kranzberg after de Karman is too much, so I scoped it as a week-3 stretch goal: reuse your earlier answers and interview you only about what's missing.
- **The eval plan has 14 cases,** each with acceptable behavior defined. Checks a program can score:
  - how much of your wording survives;
  - whether every change was flagged, checked by comparing input and output text;
  - whether every citation is in your Zotero library;
  - word limits;
  - a count of stock AI phrases.

  Voice is scored two ways: you rate versions blind, and an AI judge picks which of two versions sounds more like your writing samples. AI detectors are left out because they're unreliable.
- **Two experiments:**
  1. Free rewrite vs. **edit operations**: the model returns a list of specific edits, and code applies them. That makes "every change flagged" true by design.
  2. Giving the model your whole corpus vs. only the most relevant passages, comparing how specific the questions are, how well citations are grounded, and cost.
- **DVF is rescored to 4/3/3,** with the assumptions labeled.

## Building it with Claude

- **Build:** Python + Streamlit, written with Claude Code.
- **Models:**
  - **Claude Opus 5.5** ($4 / $20 per million tokens in/out) for the interview and assembly steps.
  - **Claude Haiku 5.5** ($0.10 / $0.50) for parsing requirements, the AI judge and the day-to-day development loop.
- **API features:**
  - Structured JSON output for the outline and the edit list.
  - Prompt caching on your corpus, so repeated runs cost less.
  - Your Zotero export for the citation check.
- **Search:** `rank_bm25`, a free local library, so no vector database is needed.
- **Logging:** every model call goes to a log file, with a "Trace" tab in the app to show one run step by step.
- **Cost:** the Claude API isn't free. My rough estimate is under $20 for all development and testing, but that's unmeasured. **The course rules say to ask the instructor before spending, so do that first.** The fallback is to run everything on Haiku (a few cents per full run) or do things by hand in the Claude app.

## Things to check

1. **The de Karman deadline:** you said Jan 27, but [PCF lists Jan 28, 2027, 11:59 PM PT](https://pasadenacf.org/scholarships/josephine-de-karman-fellowship/). PCF also says candidates must defend in or about **June 2028** and be at one of 11 eligible California universities.
2. **The de Karman writing requirements aren't public.** Please paste or screenshot them from the portal. They're the main input for the demo.
3. **SHAFR:** applicants must be SHAFR members, and the topic has to be U.S. foreign relations or international history. I made the fit gap a test case (#13), but it's also a real question for your own application. ([SHAFR page](https://www.shafr.org/dissertation-completion-fellowship))
4. **Kranzberg:** I found the 750–1,250-word abstract, CV and director's letter through a SHOT committee announcement and [SHOT's page](https://www.historyoftechnology.org/about-us/awards-prizes-and-grants/the-kranzberg-fellowship/). Confirm them on the current form.

## Before you submit (2 days)

1. Fill in the placeholders: the hours a past application took you, and the de Karman requirements.
2. Run Experiment 1 by hand in Claude: one real paragraph, a mock interview and two writing samples, comparing a free rewrite with edit operations. Screenshot the results. The guidelines give credit for evidence like this.
3. Write the correct outline by hand for each fellowship, so the outline step has something to be scored against.
4. Export to PDF. The Mermaid system diagram renders in Obsidian.

I can start setting up the Streamlit project now, or write the small script that measures how much of your wording survives, so you can run Experiment 1 before you submit.

Sources: [PCF de Karman](https://pasadenacf.org/scholarships/josephine-de-karman-fellowship/) · [SHAFR fellowship](https://www.shafr.org/dissertation-completion-fellowship) · [SHOT Kranzberg](https://www.historyoftechnology.org/about-us/awards-prizes-and-grants/the-kranzberg-fellowship/) · [SIGCIS Kranzberg announcement](https://lists.sigcis.org/archives/list/[email removed]/thread/DO2CWPSMBJ64AIRZM4WKN2474WG4QOQQ/) · [Grantable listing](https://grantable.co/grants/[long string removed])

## You · 2026-11-08 01:48 UTC

I only want a proposal for the capstone project for now, according to the capstone proposal guidelines,  not building it

**Claude** · 2026-11-08 01:48 UTC

Understood. No building; we'll stick to the proposal. Ignore my last offer to set up the Streamlit project or write the measurement script.

`Capstone proposal v03.md` is the proposal itself. I checked it against the seven items the guidelines ask you to submit:

| Guideline item | Where it is in v03 | Status |
|---|---|---|
| 1. Problem, user, workaround, why AI | Part A | Done. One placeholder: how many hours a past application took you |
| 2. User journey + system diagram | Part B | Done |
| 3. Two AI capabilities and why they fit | Part B | Done |
| 4. DVF scores with evidence and labeled assumptions | Part C | Done |
| 5. 8+ tests, scoring, 2 experiments, trace plan, failure probe | Part D | Done (14 cases) |
| 6. Scope, risks, free tools | Part E | Done |
| 7. Evidence for research or tests you actually ran | "Evidence to attach" | Optional, and only covers what you really did. Right now that's the fellowship source links |

Three things still to do:

1. **Fill the placeholders:** the hours estimate, and the de Karman requirements from the PCF portal (or note that they're only visible in the portal).
2. **Optional:** a quick hand test in the Claude app, such as rewriting one paragraph two ways, would give you real evidence for item 7. Skip it if you're short on time. The guidelines only ask for evidence of tests you actually ran.
3. **Length:** the guidelines want "a clear decision memo, not a giant speculative business plan," and v03 is fairly long. I can tighten it for the PDF, for example by shortening the build timeline and the tool details in Part E.

Do you want me to trim v03, or leave it as is?

## You · 2026-11-08 01:54 UTC

I also like the previous idea that there is an option to create a Madlibs scaffold - that seems like a unique and fun feature to promote creativity. what do you think?

**Claude** · 2026-11-08 01:54 UTC

I think it's a strong addition, and it may be the most memorable part of the product. It also supports the proposal's central claim: **the AI supplies the structure and you supply the substance.** An outline with blanks gives you something to push against, which a blank page doesn't. A finished AI draft does the opposite: it gives you ideas to copy and crowds out your own.

Right now v03 only uses "Madlibs" loosely, as a name for the section-by-section board. To make it a real feature, I'd go down to the sentence level:

> *My dissertation argues that ______ by examining ______. Where existing scholarship treats ______ as ______, I show ______. Completing it this year will let me ______.*

**Why it's worth adding:**
- **It's fun and fast.** You can fill blanks in short bursts, which is easier than writing a full paragraph.
- **The AI never puts words in your mouth.** Every blank is your content, so most of the final text is your own wording.
- **It fits the product.** Templates can be built from each funder's requirements. De Karman, SHAFR and Kranzberg would each get different sentence patterns. That adds value a single chatbot prompt can't.
- **It's testable.** It gives you a natural experiment, described below.

**A risk to name in the proposal:** templates can make everyone sound alike. That's AI slop in the structure rather than the wording. Ways to reduce it:
- offer 2–3 alternative templates for each section;
- let you edit, delete or reorder the blanks;
- base templates on the structure of *your own* past applications, not generic advice.

**A second design question:** blanks could offer optional hints drawn from your corpus (e.g., "your notes mention *dead media archive*"). Hints help when you're stuck, but they can also steer you toward what the AI suggested. They should probably stay hidden until you ask for them. That trade-off is itself worth testing.

**How it would fit into v03:**
- **User journey:** each section offers three modes: **Direct input / Madlibs / Interview**.
- **Capabilities:** unchanged. Generating templates becomes one more step in the workflow, and the hints come from searching your corpus.
- **Experiments:** replace the optional pacing experiment with **Madlibs vs. Interview vs. Direct input** on the same section. Compare how much of your wording survives, the voice score, time taken, and your own blind rating of how original each version feels. You could also test **hints shown vs. hidden**.
- **Tests:** add one case where you leave some blanks empty or contradict yourself across blanks. The system should ask you rather than fill the gaps itself.
- **Scope:** one template generator, no template library.

Want me to add this to v03? The file changed since I last edited it, so I'll read your current version first and build on it.

## You · 2026-11-08 01:55 UTC

sure, keep the proposal formatting consistent and simple too.

**Claude** · 2026-11-08 01:55 UTC

*(Read)*

**Claude** · 2026-11-08 01:56 UTC

*(Write)*

**Claude** · 2026-11-08 01:56 UTC

I updated `Capstone proposal v03.md` in your vault. Your own edits are kept: the 10–20 hours, the movie analogy, "media arts," and the shorter title.

**Madlibs is now a core feature:**
- **Why AI (Part A):** the first point is now "Structure, not content." Apply turns each funder's requirements into a fill-in-the-blank scaffold.
- **User journey (Part B):** each section now offers three modes: **Direct / Madlibs / Interview**. Madlibs includes an example template. You can edit, delete or reorder blanks or ask for another template, and hints from your corpus stay hidden until you ask.
- **System diagram:** now has a template generator step.
- **DVF (Part C):** Feasibility names "templates could make every applicant sound the same" as a risk.
- **Tests (Part D):** a new test checks that a filled-in template keeps your words exactly, and the recovery and conflict cases now cover empty or contradictory blanks.
- **Experiment 2:** now compares **Direct vs. Madlibs vs. Interview** on the same section, measuring time, how much of your wording survives, voice, and a blind rating of originality. Hints shown vs. hidden is an optional variant.

**Simplified:**
- Every part now uses the same plain headings and bullet style, with less bold text.
- The test table is merged from 14 cases to 12 and drops the "Check" column. The scoring section covers how each case is checked.
- I removed the build timeline and most of the tool details.
- I fixed the "An Fellowship" typo and the broken list numbering (it ran 1, 2, 1, 2).

**One trade-off to decide:** making Madlibs an experiment meant dropping the experiment that compared giving the model your whole corpus with giving it only the most relevant passages. The new one fits your creativity argument better. The old one was more of a pure engineering test, and graders may like that. If you'd rather keep it, I can make it Experiment 2 and turn Madlibs into a third, optional experiment.

Before you submit, you still need the de Karman requirements screenshot from the PCF portal. The hand-run Experiment 1 screenshots are optional.
