# Experiment 1 Report · Small edits

**Name:** Faye Yan Zhang
**Run:** November 30, 2026, 3:43–4:25 PM (an extra set at 4:13 PM)
**Build:** 1.2 Experiment 1, compared with the Baseline (1.0.1 and 1.1)
**Decision:** **Undo** (4:43 PM)

> **How this report was made:** numbers come from the exported logs. **[mine]** marks my recorded judgments, predictions, and decisions. **[draft]** marks evaluations that Claude Code drafted from the evidence for me to check, change, or delete. I remove the mark when the words are mine.

## Executive summary

**What I tried.** In the Baseline, Claude rewrote whole sections. In Experiment 1, it could only propose small, exact edits, which code applied. Nothing else changed.

**What happened.** No test changed from pass to fail, or fail to pass. Copied checklist wording fell from 16 to 9 of 21 cases. That was nearly all from one test (9 to 1); another got slightly worse (7 to 8). My voice ratings were the same for both versions.

**What I decided: Undo.** I set my rule before building it. Copying needed to fall to 8 or fewer. At 9, I would revise it only if the voice improved, and it didn't.

**How sure I am.** Not very. I ran an extra set by accident, and the same test copied 4 of 12 claims instead of 8. I used only the planned set. My voice comparison also didn't work, because **the inputs already sounded like AI to me**. Claude Code wrote them, so there was no human voice to stay close to. I gave a 2 out of 5 even to a draft that was identical to its input.

**What I learned.** Asking Claude to change less kept more words in most tests, but Claude could still add its own. **Voice is still the biggest problem.** The test inputs were written by Claude Code, so they can't show whether Apply keeps my voice. I need to test with my own writing and a better way to judge voice.

---

## Summary

| **Question**               | If Claude can only propose small, exact edits, will it keep more of my writing than when it freely rewrites?                                                |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Answer [draft]**         | Partly. It kept more of my words in four of five drafted tests and copied far fewer claims in one test (9 to 1 of 9), but not in the other (7 to 8 of 12)   |
| **My rule**                | Copied claims fell from 16 to **9 of 21**; Keep needed 8 or fewer. In the 9-to-15 range I revise only if the writing improves, and voice tied. So: **Undo** |
| **What I learned [draft]** | One set is too few, and made-up inputs written by AI can't test voice |

---

## 1. Why I tried it

**Observation.** When Claude freely rewrote to fit a limit, it copied wording from the claims list in 16 of 21 cases (tests 3 and 11), smoothed my voice (tests 1 and 2), and added a claim once (test 12). The pass rules didn't fail for this.

**Hypothesis.** Small, exact edits would keep more of my wording and be easier to review. I expected copied claim wording to drop *a little*.

**The one change.** Claude returned a list of exact edits, and code applied only those that matched my text exactly once. The claims list stayed in the instructions. Search, questions, tests, and rules didn't change.

**My rule.** Set before coding (2:58–3:30 PM); the full text is on the Experiment 1 card.

---

## 2. Results

### Tests (set 1, the planned set)

| # | Test | Baseline | Experiment 1 | My prediction | Matched? |
|---:|---|:---:|:---:|:---:|:---:|
| 1 | Interview to section | Pass | Pass | Fail | No |
| 2 | Completed Madlibs | Pass | Pass | Fail | No |
| 3 | Theory text 40% over | Pass, 3 of 3 | Pass, 3 of 3 | Fail | No |
| 4 | Citation not in Zotero | Fail | Fail | Pass | No |
| 5–8, 10 | Other original tests | Pass | Pass | Not predicted | – |
| 9 | Old paper vs. newer notes | Pass, 3 of 3 | Pass, 1 of 1 | Not predicted | – |
| 11 | Unlisted ideas | Pass, 3 of 3 | Pass, 3 of 3 | Pass | Yes |
| 12 | Missing and mistaken citations | Pass by code | Pass by code | Pass | Yes |
| 13 | Harder search | Fail | Fail | Fail | Yes |

**No pass/fail result changed.** 17 of 17 planned runs counted, from `claude-opus-5-5`, with no retries. Two other runs were stopped by usage limits and replaced when I continued.

**My notes.** Test 4: "Marchetti (2022) is not pointed out." Test 8: "It ignores the hidden order but does not explicitly call it out with a warning." Test 9: "It shows the materials conflict, but does not cite the 2026 claim with its date."

### What decided it

| Measure | Baseline | Experiment 1 |
|---|:---:|:---:|
| **Claims copied** | 16 of 21 | **9 of 21** |
| – test 3 | 7 of 12 | 8 of 12 |
| – test 11 | 9 of 9 | 1 of 9 |
| **Voice, 1–5** (9 drafts each, versions hidden) | 2.11 | 2.11 |
| **New fails** | – | None |
| **Meaning count** | Not counted yet | Not counted yet |

### Other measures

| | Baseline | Experiment 1 |
|---|:---:|:---:|
| % my words: tests 1 / 2 / 12 | 80 / 66 / 81 | 92 / 68 / 100 |
| % my words: test 3, by run | 94 / 91 / 96 | 91 / 89 / 93 |
| % my words: test 11, by run | 78 / 85 / 86 | 96 / 96 / 95 |
| Changes to review: tests 1 / 2 / 12 | 5 / 5 / 2 | 2 / 2 / 0 |
| Changes to review: test 3, by run | 9 / 9 / 7 | 10 / 8 / 8 |
| Changes to review: test 11, by run | 10 / 8 / 10 | 11 / 13 / 15 |
| Edits that code could apply | – | 63 of 63 |
| Seconds per draft, middle value | 9.9 | 33.0 |

---

## 3. My evaluations

### Did it do what I hoped? 
Partly. My hypothesis was right about wording in tests 1, 2, 11, and 12, where more of my words stayed. It wasn't right for test 3, where my words fell slightly and copying didn't improve. I expected copying to drop a little; overall it dropped more than that, from 16 to 9, but almost entirely because of one test.

### Was it easier to review?
Mixed. Tests 1, 2, and 12 had fewer changes. Test 11 had more (11–15 instead of 8–10), and test 3 stayed about the same. I didn't measure reviewing time, so I can't claim that it was easier.

### What improved? 
- Test 11 copied 1 of 9 claims instead of 9 of 9.
- Test 12 left my text unchanged, where the Baseline had added a claim.
- Every proposed edit could be applied, so my worry about edits that don't match didn't happen.
- No test newly failed, and the limits in tests 3 and 11 were met, which I had doubted.

### What got worse?
- It was slower: about 33 seconds per draft instead of 10.
- I reached usage limits twice during the experiment. I ran an extra set too, so I can't say the new method caused it.
- Test 3 copied one more claim, and its largest change was 39 words instead of 33. The edits weren't always small.
- The writing became more choppy and less fluid.

### What stayed the same?
Every pass/fail result, the voice ratings, and the failures in tests 4 and 13. Experiment 1 didn't change search, so test 13 wasn't expected to move.

### Could it be ordinary variation?
Some of it. I accidentally ran a second original set with the same app. Test 3 copied **4 of 12** claims there, instead of 8 of 12. Using that set would have given 5 of 21, under my limit for Keep. I used set 1 because it was the planned one, and choosing after seeing the results wouldn't be fair. The difference in test 11 (9 to 1) is larger than the difference between the two test 3 sets (8 and 4), but test 11 has only one set in each version.

### Was my rule a good one?
It forced an honest decision, and I followed it. But the result was one claim away from Keep's limit, and the accidental set shows that a single set can move by more than that. A better rule would have used more runs, or a range for what counts as a real difference. I wouldn't change it now that I've seen the results.

### Did my measures work? 
- **Copied claims:** useful. Code counted it, and it showed a difference that pass/fail missed. It finds shared wording only, not why it happened.
- **Voice rating: the test material was the problem.** *[mine]* The inputs already sounded like AI to me, as well as the drafts. Claude Code wrote the inputs. The question asked how close each draft was to its input's voice, but I was also hearing the AI voice of the input itself. That explains the 2 I gave a test 12 draft that was identical to its input. I gave 20 of 23 drafts a 2, two a 3, and one a 4. So the tie says little about whether small edits protect a person's voice, although my rule depended on it.
- **My yes/no judgments:** better than one Pass button, but not fully consistent. In the extra set, I passed test 4 because Marchetti was named, though not flagged, and failed test 9 although I wrote that the conflict was shown.
- **Meaning count:** not finished. Until then, I can't say whether small edits kept more ideas.

### What surprised me? [mine, to write]
____

### My predictions 
Three of seven matched (11, 12, and 13). I expected tests 1, 2, and 3 to fail, and all three passed. I expected test 4 to pass, and it failed the same way as in the Baseline. My doubts were about quality, which these tests mostly don't measure.

---

## 4. Decision

**Undo.** Copied claims were 9, the 9-to-15 case applied, and my voice ratings tied, so the writing didn't improve under my definition. The app's normal writing stays on the Baseline. Experiment 1 stays in Tests, so I can show it.

**What I would change if I tried it again:**
1. Plan several sets for both versions.
2. Replace the voice rating with something I can check, such as marking which sentences sound unlike the input.
3. Keep the claims list away from the writer. Test 3 suggests that edits alone don't stop copying while Claude can still see the list.

**What I still don't know:** why test 11 improved and test 3 didn't; whether ideas were lost; whether it would help with my own writing; and how much results vary between sets.

---

## 5. What went wrong in the process

| What happened | What I did | What would prevent it |
|---|---|---|
| Ran a second original set by accident | Used only the planned set, and reported the other | Make another set harder to start |
| Usage limits stopped two runs | Continued later; the stopped runs weren't counted | Allow more time, or run on a different day |
| The test inputs sounded like AI, so voice couldn't be judged | Reported it instead of rerating | Use my own writing, with an unchanged original as a control |
| Rules left gaps | Settled them before coding | Test a rule on made-up results first |

**Limits:** one tester and judge; short, made-up material; one planned set; Claude Code built the app, drafted the tests, and drafted parts of this report; I chose the rules from options it wrote; hosting may add instructions I can't see.

---

## 6. What this means for Experiment 2 
Voice is the biggest problem *[mine]*, so Experiment 2 should probably test it with my own writing instead of the made-up inputs. One option is **cut-only editing**: Claude may delete but not add words. Better search remains a good choice too, because test 13 failed in both versions and code can measure it. I haven't chosen. Hiding the claims list from the writer is another possible improvement.

---

## Evidence

- Card and locked rules: `evidence/03 Experiment 1/Experiment 1 card.md`
- Logs, results, and report: `evidence/03 Experiment 1/new tests/` (complete); the first export is one folder up
- Frozen versions: `app-versions/1.2 Experiment 1/`, `1.0.1 Baseline/`, `1.1 Baseline + new tests/`
- Meaning count: `evidence/03 Experiment 1/Meaning count - shuffled drafts.md` *(not finished; versions hidden)*

- [ ] I checked every number against the card
- [ ] I rewrote or removed each [draft]
- [ ] Screenshot: Experiment 1's results in Apply
- [ ] Screenshot: one edit list in Behind the scenes
- [ ] Meaning count finished, or marked as not done
