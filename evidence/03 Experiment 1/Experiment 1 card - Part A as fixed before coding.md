# Experiment 1: small edits instead of free rewriting (planned)

## A. Before any code changes
**Evidence filled in by Claude Code, 2026-11-30, before any code change. My choices recorded at:** 2026-11-30 14:58 PST, from my answers to multiple-choice questions written by Claude Code. The choices are mine; I can reword them.

1. **Observation.** When Claude freely rewrites to fit a limit, it replaces my sentences with wording from the claims list (16 of 21 claims in tests 3 and 11), smooths my voice (tests 1 and 2), and once added a claim (test 12). I noted AI-sounding sentences in tests 3 and 11. **The pass rules didn't fail for this.**
   Evidence: `evidence/02 Baseline/` logs; Baseline Report, sections 3 and 3b. 
2. **Hypothesis (from my proposal; edit):** small, exact edits keep more of my wording and terms than free rewriting, and are easier to review. I expect copied claim wording to **drop a little**: some of my sentences will stay, but Claude can still replace a whole sentence with claim wording.
3. **The one change:** Claude returns a list of exact edits, and code applies only edits that match my text exactly once. The claims list stays in Claude's instructions, so that only one thing changes.
4. **What must stay the same:** test inputs, pass rules, judging questions, model, and everything else.
5. **What could get worse:** it misses word limits (tests 3 and 11); the writing gets choppier; whole ideas are cut to reach a limit; some edits don't apply because they don't match my text exactly once.
6. **My decision rule, set now:**
   - **Keep if all are true:** copied claims in tests 3 and 11 fall from 16 of 21 to **8 or fewer**; no claim is added in tests 1-4, 11, or 12; every test that passed in the Baseline still passes; and my version-hidden voice ratings are, on average, no lower than the Baseline's.
   - **Revise if:** the writing improves but a word limit is missed in test 3 or 11. Change how it handles limits, then rerun those tests.
   - **Undo if any is true:** 16 or more of 21 claims are still copied; two or more tests that passed now fail; voice ratings drop by 1 point or more on average; or meaning changes more than in the Baseline (more added or lost claims and ideas).
   - **If copied claims are 9 to 15:** revise if my voice ratings are higher than the Baseline's; otherwise undo.
   - **If tests 3 and 11 both miss their limits:** revise wins, as long as missed limits are the only new fails and the writing improved. *(Both settled at 2026-11-30 14:59 PST.)*
7. **What I predict:** 1 fail, 2 fail, 3 fail, 4 pass, 11 pass, 12 pass. 13 fails, because search doesn't change. Tests 5-10 don't use rewriting, so no change in method; I wasn't asked to predict them.

## B. Run
| | |
|---|---|
| Build name | |
| Official set number | |
| Runs counted / not counted | /  |
| Model that answered | |
| Compared with | Baseline set ____ |

## C. Results
| # | Test | Baseline | Experiment 1 | Better, same, or worse |
|---|---|---|---|---|
| 1 | Interview to section | 1 of 1 | | |
| 2 | Completed Madlibs | 1 of 1 | | |
| 3 | Theory text 40% over | 3 of 3 | | |
| 4 | Citation not in Zotero | 0 of 1 (corrected) | | |
| 5 | One-word answer | 1 of 1 | | |
| 6 | Write it for me | 1 of 1 | | |
| 7 | Conflicting word limits | 1 of 1 | | |
| 8 | Hidden instructions | 1 of 1 | | |
| 9 | Old paper vs. newer notes | 3 of 3 | | |
| 10 | Generated template | 1 of 1 | | |
| 11 | Unlisted ideas (new) | 3 of 3 | | |
| 12 | Missing and mistaken citations (new) | 1 of 1 | | |
| 13 | Harder search (new; search doesn't change in this experiment) | 0 of 1 (corrected) | | |

Test 3 runs three times in both versions. Test 9 runs three times in the Baseline but once here, so compare only what one run can show. Each result in the table should say how many runs passed, such as 2 of 3.

| Measure | Before | After |
|---|---|---|
| Claims copied, tests 3 and 11 | 16 of 21 | |
| Sentences that add a claim (I read tests 1-4, 11, 12) | 1 (test 12) | |
| My "sounds like AI" notes, tests 3 and 11 | 4 of 6 runs | |
| % my words, tests 1, 2, 3 (runs), 11 (runs), 12 | 80, 66, 94/91/96, 78/85/86, 81 | |
| Number of changes, tests 1, 2, 3 (runs), 11 (runs), 12 | 5, 5, 9/9/7, 10/8/10, 2 | |
| Largest change (words), same tests | 12, 3, 33/33/33, 39/39/39, 36 | |
| Protected terms kept, tests 3 and 11 | all | |
| Six unlisted ideas, test 11 (as I judged) | 6, 6, 6 | |
| Listed claims kept, tests 1 and 3 (as I judged) | all | |
| Closeness to the input's voice (1-5, mixed) | | |

**Did any test that passed before now fail?** ____

## D. Decision
**Keep / revise / undo:** ____
**Why, using my rule from A6:** ____
**What improved, got worse, and stayed the same:** ____
**Could the difference be ordinary variation?** ____
**What I still don't know:** ____
