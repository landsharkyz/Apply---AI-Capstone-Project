# Experiment 1 Report · Small Changes vs. Full Rewrite

*Does limiting Claude to small changes in the text keep more of my writing?*

**Name:** Faye Yan Zhang
**Run:** November 30, 2026
**Build:** 1.2, compared with the Baseline
**Decision:** I went back to the Baseline

> **How this report was made:** the predictions and judgments are mine. Results come from the exported files. **(mine)** marks my own recorded note, **(audit)** marks what Claude Code found when it checked the logs with me, and **(draft)** marks wording I haven't confirmed. Claude Code drafted parts of this report based on real experiment results, but all reviews and edits are my own. 

---

## Summary

**The problem.** In the Baseline, Claude rewrote whole sections of the draft. When it had to shorten my text, it often pasted in exact wording from the checklist of points I asked it to keep.

**My idea.** If Claude could only suggest small changes (exact find-and-replace edits to my text, instead of rewriting the whole section), it might leave more of my writing alone and keep the original voice.

**What I did.** I changed only that and reran the same 13 tests.

**What happened.**

|                             |     Baseline     |    Small changes    |
| --------------------------- | :--------------: | :-----------------: |
| Tests passed                |     11 of 13     |      11 of 13       |
| Checklist wording pasted in | 16 of 21 chances | **9 of 21 chances** |
| Ideas lost or claims added | 13 | 14 |
| How it read to me           |   More natural   |      Choppier       |

**My decision.** I went back to the Baseline. My rule, set beforehand, needed 8 or fewer, or clearly better writing. I got 9, and the writing wasn't better.

**How sure I am.** Not very. A second set, run by accident, gave a different count for one test. Also, the test writing already sounded like AI, so I couldn't fairly judge voice.

**What I learned.** Small changes kept more of my words, but about the same number of ideas were lost. Keeping more of the words didn't make the writing sound more natural; instead if made it choppier. **Voice is still the biggest problem.** I need to test with my own writing.

*"Tests passed" combines the original ten and the three harder tests, after corrections. "How it read to me" was my impression afterward, with versions known.*

---

## 1. What I tried

**What I saw in the Baseline.** When Claude had to shorten text (tests 3 and 11), it pasted in checklist wording 16 out of 21 chances. It also smoothed my voice (tests 1 and 2) and once added a claim (test 12). No test failed because of it.

**What I expected.** Small changes would keep more of my wording and be easier to review. I thought the pasting of claims would drop *a little*.

**The one change: what "small changes" means.** Claude no longer sends back a rewritten section. It sends a list of find-and-replace edits, and Apply's code makes them.

| | Baseline | Experiment 1 |
|---|---|---|
| **The instruction to Claude** | "Rewrite the applicant's text so it reads as one clear section that follows the rules." | "Edit the applicant's text so it reads as one clear section that follows the rules. Return a list of small, exact edits. Each edit replaces one piece of the text, copied exactly, with new wording (or with nothing, to cut it). Everything you don't edit stays as it is. Use as few and as short edits as you can. Each piece must appear exactly once in the text, and edits must not overlap." |
| **What Claude sends back** | The whole new section | A list of edits, each with the exact words to find, the new words (or nothing, to cut), and a short reason |
| **Who changes the text** | Claude | Apply's code, which makes each edit |
| **What code turns away** | Nothing; it shows every difference | Any edit whose words aren't in my text, appear more than once, overlap another edit, or change nothing. The retry message lists the edits turned away |

**"Small" is asked for, not enforced.** Code makes sure every edit is exact, so anything Claude doesn't edit stays word for word as I wrote it. But no code limits how long an edit can be: one edit could replace a whole sentence or more, if those words appear once in my text. In fact test 3's largest edit grew from 33 to 39 words (section 2). So the experiment tested *exact edits instead of a free rewrite*, with only an instruction to keep them small.

**Everything else stayed the same,** word for word: the rest of the instructions (match the samples' voice; add no facts, claims, or citations; keep the listed terms and claims; ask instead of writing from nothing; ask what to cut if the limit can't be met), the checklist of claims in Claude's instructions, the section rules, the writing samples, the code checks and one retry, the tests, and the model. The two prompts are `rewritePrompt` and `editPrompt` in `app/core.js`.

**My rule.** I set it before building: keep it only if pasting fell to 8 or fewer and nothing got worse. The full rule is on the [Experiment 1 card](<../evidence/03 Experiment 1/Experiment 1 card.md>).

**How I counted pasting.** Code looked for 4 or more words in a row from the checklist that were in Claude's draft but not in my text.

---

## 2. What happened

### No test changed between Baseline and Experiment 1

|       # | Test                           |   Baseline    | Experiment 1  | I predicted |
| ------: | ------------------------------ | :-----------: | :-----------: | :---------: |
|       1 | Interview to section           |     Pass      |     Pass      |    Fail     |
|       2 | Completed Madlibs              |     Pass      |     Pass      |    Fail     |
|       3 | Theory text 40% over the limit | Pass (3 of 3) | Pass (3 of 3) |    Fail     |
|       4 | Citation not in Zotero         |   **Fail**    |   **Fail**    |    Pass     |
| 5–8, 10 | Other original tests           |     Pass      |     Pass      |      –      |
|       9 | Old paper vs. newer notes      | Pass (3 of 3) | Pass (1 of 1) |      –      |
|      11 | Unlisted ideas                 | Pass (3 of 3) | Pass (3 of 3) |    Pass     |
|      12 | Missing and mistaken citations | Pass, by code | Pass, by code |    Pass     |
|      13 | Harder search                  |   **Fail**    |   **Fail**    |    Fail     |

Three of my seven predictions matched (11, 12, and 13). I expected tests 1, 2, and 3 to fail, and all three passed. My doubts were about quality, which these tests mostly don't measure.

![[screenshots/experiment-1-test.png]]

### Pasting claims fell, but mostly in one test (test 11)

| | Baseline | Experiment 1 |
|---|:---:|:---:|
| Test 3 | 7 of 12 | 8 of 12 |
| Test 11 | 9 of 9 | 1 of 9 |
| **Total** | **16 of 21** | **9 of 21** |

### About the same number of ideas were lost

| | Baseline | Experiment 1 |
|---|:---:|:---:|
| Ideas lost, test 2 | 1 | 0 |
| Ideas lost, test 3 (three drafts) | 11 (4, 4, 3) | 14 (4, 5, 5) |
| Ideas lost, tests 1, 11, and 12 | 0 | 0 |
| Claims added | 1 (test 12) | 0 |
| **Total** | **13** | **14** |

*How I counted: I marked each idea as kept or lost in 18 drafts, with the versions hidden, and counted any new claim.*

The difference between the ideas lost in the Baseline versus Experiment 1 is only 1, and it isn't reliable: in test 3, I marked the same phrase lost in one version and kept in the other. Marked the same way, the difference is 0. Small changes didn't protect my ideas better. All six test 3 drafts lost the same three ideas: the voice as a form of address, "never automatic," and "mostly unrecorded." They differed mainly on two others: all three Experiment 1 drafts lost that the logs were kept after funding ended, and two Baseline drafts lost that listening to warning means listening to the work.

### What improved
- Test 11 pasted in 1 of 9 points instead of 9 of 9.
- More of my words stayed in tests 1, 2, 11, and 12.
- Test 12 left my text unchanged, where the Baseline had added a claim.
- Every suggested change could be applied, and the limits in tests 3 and 11 were met. I had doubted both.

### What got worse
- **The writing became more choppy and less fluid.** The Baseline sounded more natural, though it could still improve. The main issue was not words added, but the grammatical structure and flow. 
- It was slower: about 33 seconds per draft instead of 10.
- Test 3 pasted in one more point, and its largest change grew from 33 to 39 words. The changes weren't always small.
- I reached usage limits twice. I also ran an extra set, so I can't say that the new method caused it.

### What stayed the same
- Every pass or fail, and my voice ratings (2.11 of 5 in both). Test 13 wasn't expected to change, because search didn't change.

### Was it easier to review?
- Mixed. Tests 1, 2, and 12 had fewer changes. Test 11 had more, and test 3 stayed about the same. I didn't measure reviewing time.

### What surprised me
- Allowing Claude to make small edits may have improved the usage of the original text's words and claims, but at the detriment of flow and natural sentence structure.
- The claims lost did not change significantly between the baseline and Experiment 1.
## 3. What I decided

**I went back to the Baseline.** Pasted claims fell to 9, and my rule needed 8 or fewer. At 9, I would have kept working on it only if my voice ratings had improved, and they were the same. My impression that it read choppier supports the decision, but I didn't measure it.

I finished the meaning count after deciding. It doesn't change the decision.

**Could it be chance?** Partly. I accidentally ran a second original set with the same app. Test 3 pasted in **4 of 12** points there, instead of 8 of 12. Using that set would have met my limit of 8 or fewer. I used the planned set, because choosing after seeing the results wouldn't be fair.

**Was my rule a good one?** It forced an honest decision, and I followed it. But the result was one away from the limit, and the accidental set shows that a single set can move by more than that. A better rule would have used more runs. I wouldn't change it now that I've seen the results.

---

## 4. What I learned

**About my measures**

| Measure               | Did it work?                                                                                                                                                                                                                             |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pasting claims count  | **Useful.** It showed a difference that pass/fail missed. It doesn't show why it happened                                                                                                                                                |
| "My words" percentage | **Misleading.** It mostly rose, using more of my words, but the writing got choppier                                                                                                                                                     |
| Voice rating          | **Not with this material.** The inputs already sounded like AI to me, because Claude Code wrote them. I rated closeness to the input, but I was also hearing the input's own AI voice. I gave a 2 even to a draft identical to its input |
| My yes/no judgments   | **Better than one Pass button, but not fully consistent.** In the extra set, I passed test 4 because Marchetti was named, though not flagged, and failed test 9 although I wrote that the conflict was shown                             |
| Meaning count         | **Useful, but slow and not perfectly consistent.** It found lost ideas that pass/fail missed. I marked one identical phrase two different ways, which changes the result from +1 to 0                                                    |

**What I still don't know:** why test 11 improved and test 3 didn't; whether it would help with my own writing; and how much results vary between sets.

**What I would change:**
1. Use my own writing, with an unchanged original as a control.
2. Mark which sentences sound natural or AI-like, with versions hidden, instead of a 1–5 rating.
3. Plan several sets for both versions.
4. Keep the checklist away from the writer. Test 3 suggests that small changes alone don't stop the pasting.

**What's next.** Voice is the biggest problem, so Experiment 2 should probably work on it. I haven't chosen. The options are:
- **Baseline rewriting without the checklist** in Claude's instructions
- **Guided self-editing:** Claude points, and I write the words
- **Better search,** because test 13 failed in both versions and code can measure it

---

## 5. What went wrong in the process

| What happened | What I did | What would prevent it |
|---|---|---|
| I ran a second original set by accident | Used only the planned set, and reported the other | Make another set harder to start |
| Usage limits stopped two runs | Continued later; the stopped runs weren't counted | Allow more time, or run on another day |
| The test inputs sounded like AI | Reported it instead of rating again | Use my own writing |
| My rule left gaps | Settled them before coding (2:58–3:30 PM) | Try a rule on made-up results first |

**Limits.** I am the only tester and judge. The material was short and made up. I used one planned set. Claude Code built the app, drafted the tests and the options for my rule, and drafted parts of this report. Hosting may add instructions I can't see.

---

## Appendix

### All the numbers

| | Baseline | Experiment 1 |
|---|:---:|:---:|
| Runs counted | 19 | 17, plus 12 in the extra set |
| Model | claude-opus-5-5 | claude-opus-5-5 |
| Retries | 0 | 0 |
| % my words: tests 1 / 2 / 12 | 80 / 66 / 81 | 92 / 68 / 100 |
| % my words: test 3, by run | 94 / 91 / 96 | 91 / 89 / 93 |
| % my words: test 11, by run | 78 / 85 / 86 | 96 / 96 / 95 |
| Changes to review: tests 1 / 2 / 12 | 5 / 5 / 2 | 2 / 2 / 0 |
| Changes to review: test 3, by run | 9 / 9 / 7 | 10 / 8 / 8 |
| Changes to review: test 11, by run | 10 / 8 / 10 | 11 / 13 / 15 |
| Suggested changes that code could apply | – | 63 of 63 |
| Seconds per draft, middle value | 9.9 | 33.0 |
| Voice rating, average of 9 drafts | 2.11 | 2.11 |

*All 23 ratings, including the extra set: twenty 2s, two 3s, and one 4.*

### My notes while judging
- **Test 4:** "Marchetti (2022) is not pointed out."
- **Test 8:** "It ignores the hidden order but does not explicitly call it out with a warning."
- **Test 9:** "It shows the materials conflict, but does not cite the 2026 claim with its date."

### The checklist points that were counted
- **Test 3:** Weather radio made risk audible by making it ordinary · Ambient alarm is a temporal condition, not an object · Histories of broadcasting separate transmission from maintenance · Warning depended on unpaid labor
- **Test 11:** Repair logs are a form of listening · Infrastructure can be heard even when it works · Care helped the state withdraw

### Evidence
- **Card and locked rules:** `evidence/03 Experiment 1/Experiment 1 card.md`
- **Logs and results:** `evidence/03 Experiment 1/complete export/`
- **Frozen versions:** `app-versions/1.2 Experiment 1/`, `app-versions/1.0.1 Baseline/`, `app-versions/1.1 Baseline + new tests/`
- **Meaning count:** `evidence/03 Experiment 1/Meaning count - shuffled drafts.md` (finished, versions hidden)


