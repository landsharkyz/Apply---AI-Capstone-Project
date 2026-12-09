# One-on-one cheat sheet

*Set up by Claude Code on December 1 from my evidence. The facts and where to click are filled in; the answers are mine to write, in my own words, as short notes I can glance at. Keep it to one page.*

**What they'll ask me to do** (from the guidelines): demonstrate a real journey · explain the two AI capabilities · reconstruct a failure or surprise · defend a change and its tests · respond to a changed requirement.

---

## 1 · The live demo (about 5 minutes)
**Before the session:** open https://claude.ai/artifact/DdQyrb6CfKZb6advGV2xB7 (build 1.10.2; the number is in the header), signed in. Make a made-up application ahead of time with the files below, so I'm not uploading live. Have `test materials (made up)/4 Copy and paste` open to paste from.

| Step | Where to click | What to point out |
|---|---|---|
| 1 | **My materials** | Made-up documents already loaded (from `test materials (made up)/1 My materials`) |
| 2 | **Write > Section rules** | Funder's instructions, word limit, protected terms, claims (on screen: "terms to keep exactly" and "main points to keep") |
| 3 | **Think > Interview > Ask me a question** | The question, and *What this question is based on* with its passage count; each passage shows 3 lines, click to see all. With wider search on (the default since 1.10.2), Claude chose those passages, so ones in other words can appear |
| 4 | Answer, then **Add to my draft** | Nothing joins the draft until I add it; *Earlier questions* folds away and counts answers not in the draft yet |
| 5 | **Suggest changes** | Blue = suggested, red = removed, red outline = look closely; Approve all leaves meaning changes for me |
| 6 | **Behind the scenes > Open** | Each step: search, prompt, answer, checks, with a plain summary |

**Keep the demo simple:** stay on **Write** for steps 2–5, and show **Behind the scenes** once, at step 6. Open **Tests** only when asked to show results; its screens are detailed and built for running experiments, not for a first look.

**If asked about 1.9:** **Think > Draft from materials** has two options. *Start from my own sentences* uses only my words; *Write a first draft with AI* brings every sentence as a suggested change to accept or reject, with [MISSING] where my materials say nothing. Not part of any experiment.

**If something fails live:** open Behind the scenes, find the step that went wrong, and name the layer (prompt, context, harness, loop).

## 2 · The two capabilities (30 seconds)
| Capability | Where it shows | My one-line explanation (mine) |
|---|---|---|
| Grounded retrieval | Interview's *What this question is based on* | ____ |
| Checked workflow | Suggest changes → checks → retry → my approval | ____ |

## 3 · My three stories

| Story | Evidence to show | Key facts | My point in one sentence (mine) |
|---|---|---|---|
| **A failure: Trace A** (Baseline test 3) | `reports/screenshots/baseline-one-run-log.png`; run mx3sffvv94nec | Passed code and my judgment; prompt held the claims list word for word; the answer used its sentence, not mine; 16 of 21 copied | ____ |
| **A surprise: the surprise attack** | `surprise-attack-note.png`, `surprise-attack-draft.png` | Asked first; then 4 flagged changes, Approve all took 0; one added "Further interviews will address these questions"; my call Partly, my rule says Fail | ____ |
| **A decision: Experiment 3's Undo** | `evidence/05 Experiment 3/apply-experiment3-counts.md` | Rule locked before coding; different-word 2 vs. 2; my documents 5 → 3; sealed questions Claude Code never saw | ____ |

## 4 · Likely questions (my answers, as short notes)

| Question | Evidence nearby | My answer (mine) |
|---|---|---|
| Why not just use a chatbot? | Test 6: declined to draft; every change needs my approval | ____ |
| You added an AI draft in 1.9. Doesn't that contradict "the AI asks, I write"? | Added after my own use; every sentence is a suggested change I review; accepted words count as AI words; [MISSING] instead of invented facts; untested | ____ |
| Why did all three experiments end in Undo? Is that a failure? | Each had a rule locked before coding | ____ |
| How do you know you didn't fool yourself? | Two judgments corrected from logs; sealed questions; versions hidden | ____ |
| What would you build next, and why? | Added-claim warning now built (1.10). Still open: claims list away from the writer (Trace A, 16 of 21); Apply's suggested wording reappearing in drafts (surprise attack, twice); "a form of address" missed by the ideas check | ____ |
| What did you change after testing, and how do you know it works? | 1.10: review warnings, ideas check, wider search. Checked with locked rules in a private test copy: check A (every claim-adding change warned), C (7 of 9 fair), D (7 of 10 lost ideas flagged); wider search passed Experiment 3's own rule. But the warnings never changed what Approve all took | ____ |
| What did Claude Code do, and what did you do? | Memo, Limits and AI's role | ____ |

## 5 · Changed requirements (think ahead)
*They may change the scenario. One note each: what I'd test, change, or worry about.*

| If… | What I'd test or change (mine) |
|---|---|
| A funder allows AI-written drafts | ____ |
| An applicant has 50 documents, not 4 | ____ |
| Other people start using Apply | ____ |
| A section must be written in another language | ____ |
| The model changes to a cheaper one | ____ |

**Numbers to remember:** Baseline 9 of 10 and 2 of 3 · copied 16 of 21 · Exp 1: 9 of 21 · Exp 2: 85% vs. 76% (my own 88%) · Exp 3: 2 vs. 2, my documents 5 → 3 · wider search (after testing): 6 of 6 vs. 2, test 13 passed 3 of 3, on by default since 1.10.2 · checks of 1.10: warnings 7 of 9 fair, ideas check 7 of 10 · 48 logged runs replay identically.
