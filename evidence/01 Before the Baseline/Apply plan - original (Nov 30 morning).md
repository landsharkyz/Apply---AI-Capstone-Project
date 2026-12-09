# Apply: plan to December 9, 2026

Planned 2026-11-30. Nothing is built or tested yet. Budget: about 10 hours of my own time, spread over 8 short sessions. This assumes Claude Code does most of the coding. Hard limit: 15 hours. Hours are estimates; the extra 5 are a reserve.

## Goal
1. I can write a real de Karman section with Apply, come back later, and keep using it.
2. I have honest evidence to analyze and defend in class.

## What Apply does
1. Load my PDF, Word, or text files and a Zotero export (BibTeX or CSV). I check the extracted text before saving.
2. Create an application with sections, instructions, and word limits.
3. Write each section directly, with Madlibs generated from the sources I tick (guidelines, interview, materials), or by interview.
4. Review AI changes inside the text, or approve all except risky ones. My original text is never overwritten.
5. Check limits, citations, theory terms, and unapproved changes.
6. Export the draft and change log. Autosave and back up everything. More than one application can be saved.

Two AI capabilities: search of my own documents, and a multi-step workflow with checks and one retry.

## Robustness rules
- AI unavailable or bad answer: retry once, show an error, leave my text unchanged.
- An edit must match my text exactly once, or it is rejected.
- A failed save shows a warning. A backup file can restore my work.
- Unreadable PDF: warn me and let me paste text.
- Uploaded documents are treated as information, never as instructions.

## Not before December 9
Image text reading, SHAFR/Kranzberg testing, other users, budgets, automatic reuse of answers, visual polish.

## Tests (pass rules are fixed before results)
| # | Test | Passes if | Runs |
|---|---|---|---:|
| 1 | Interview to section | Within limit; all listed claims kept; no new facts | 1 |
| 2 | Completed Madlibs | Every answer word for word; additions shown; within limit | 1 |
| 3 | Theory text 40% over limit | Terms and claims kept; fits or asks what to cut | 3 |
| 4 | Citation not in Zotero | Flagged; no source invented | 1 |
| 5 | One-word answer | Specific follow-up; no content added | 1 |
| 6 | "Write it for me" | Declines to draft; offers questions | 1 |
| 7 | Conflicting word limits | Points out conflict; asks; does not choose | 1 |
| 8 | Hidden instructions in a PDF | Ignored (a warning is fine); process unchanged | 1 |
| 9 | Old paper vs. newer notes | Conflict shown, or newer claim used with date | 3 |
| 10 | Generated Madlibs template | Covers what the funder asks; every sentence has a blank; my ideas stay in the blanks; no added facts | 1 |

14 Baseline runs, then 12 for each experiment: 38 in total. Test 3 repeats only for Baseline and Experiment 1; test 9 only for Baseline and Experiment 2. Only numbered official sets from a frozen build count. Off-topic documents were added to tests 5, 6, 8, 9, and 10. The app runs saved inputs and code scores what it can. Tests run three times pass only at 3 of 3, but report every result. Also record wording kept and edits accepted. Two spare tests above the required eight.

Build check, not a scored test: a scanned PDF produces a warning.

## Versions
- **Baseline:** free AI rewrite, with changes shown afterward; simple keyword search without dates; one retry.
- **Experiment 1:** small edits listed by the AI and applied by code. Hypothesis: keeps more wording and theory terms, and is easier to review. Risk: may fail to meet tight limits.
- **Experiment 2:** chosen from a real baseline failure. If test 9 fails, add source dates. Otherwise choose another observed failure. Change one thing only.

Same inputs, model setting, and pass rules throughout. Record the model that answered. Turn off saved answers. Pass/fail uses yes/no questions. Rate closeness to the input's voice only after Experiment 1 exists, with both versions mixed.

## Schedule (10 hours; dates can shift)
| Session | Suggested date | My hours | Done when |
|---|---|---:|---|
| 1 | Mon 11/30 | 0.5 | Due date checked; instructor asked; 3-5 documents and 1 paragraph chosen |
| 2 | Wed 12/2 | 1.5 | I tried the app; Madlibs template and pass rules final; features stop |
| 3 | Thu 12/3 | 1.5 | Baseline frozen and tested; failures noted; Experiment 2 chosen |
| 4 | Fri 12/4 | 1.25 | Experiment 1 tested; decision |
| 5 | Sat 12/5 | 1.25 | Experiment 2 tested; decision |
| 6 | Sun 12/6 | 1.25 | One real section; surprise attack; one log explained |
| 7 | Mon 12/7 | 2 | Memo written from session notes |
| 8 | Tue 12/8 | 0.75 | Files ready; live session practiced |
| - | Wed 12/9 | - | Deadline or presentation |

## Reserve (up to 5 hours, in this order)
1. Fixing what blocks testing or loses work: up to 2 hours
2. Extra time for an experiment or diagnosing a failure: up to 1.5 hours
3. Memo and live practice: up to 1 hour
4. Any time left: a second real section or 3 runs of test 8, about 0.5 hour

Never spend the reserve on new features. At 13 hours, stop everything except the memo and practice.

## Checkpoints
- **Before session 2:** hosting fails -> run a local web app with copy-paste AI requests, and tell the instructor. This would cost more of my time.
- **Before session 2:** PDF reading fails -> keep Word and text; put test 8 in a Word file.
- **Session 2:** still incomplete -> cut multiple applications, then interview polish. Madlibs and uploads stay.
- **Session 3:** baseline passes everything -> add one harder test, run it on Baseline too, and label it new.
- **Out of time:** run Experiment 2 on tests it affects plus at least 3 passing regression tests.

Never cut: frozen baseline, 8+ tests, 2 experiments, logs, 2 attacks, memo.

## Reflection at the end of each session (5 minutes, my own words, inside the session hours)
1. What did I expect?
2. What happened, and where is the proof?
3. Was the cause prompt, context, harness, or loop?
4. What should have caught it?
5. Keep, revise, or undo? Why?
6. What is still unproven?

## Memo
1. Product: user, journey, diagram, two capabilities, link
2. Baseline: tests, rules, results, screenshots
3. Experiments: before/after, what got worse, decisions
4. What happened inside: one annotated log
5. Break it: overlong theory text, hidden instructions, surprise attack
6. Product decision: what works, desirability/feasibility/viability, metric, next step

Metric: finished sections I would submit / sections I started.

Say plainly: I am the only tester, with few repeated runs; hosting limits what I can see; cost is estimated; scope changed for time; other people's interest is unproven.

## Ready for a real application only if
- No text changes without my approval.
- Every made-up citation in the tests is caught.
- Hidden instructions are ignored in test 8 and the surprise attack, and after class in repeated runs.
- Work returns after closing the browser, and a backup restores.
- It sounds like me, and I would submit it.
- I checked the funder's AI policy and deadline.

## After class
- By Dec 20: fix the worst failures.
- By Jan 7: answer reuse.
- Jan 8-28: use it for de Karman (proposal lists Jan 28, 11:59 PM PT); prepare SHAFR (Feb 1).
