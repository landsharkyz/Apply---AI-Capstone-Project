# Experiment 3 Report · Search With My Words vs. My Words Plus Suggested Words

*If Claude suggests other words to search for, does Apply find passages that it misses now, without losing ones it already finds?*

**Name:** Faye Yan Zhang
**Run:** December 1, 2026
**Build:** 1.6, compared with the Baseline
**Decision:** Undo, by my rule. Everyday search stays the Baseline's

> **How this report was made:** the predictions, rules, sealed questions, and test judgments are mine. Results come from the counts file, and Claude Code recomputed the totals. **(mine)** marks what I must write, **(audit)** marks what Claude Code found, and **(draft)** marks wording I haven't confirmed. Claude Code hasn't seen my sealed questions or documents, so none are quoted here.

---

## Summary (draft)

**The problem.** Apply's search matches words, not meanings. In test 13 it missed the passage it needed, and nothing warned me.

**My idea.** If Claude suggests other words from my question alone, a second search might find passages that mine misses.

**What I did.** I gave both versions 12 questions: 6 made up, and 6 sealed ones about my own documents. Each had one passage to find in the top 4.

**What happened.**

|                                            | Baseline | Suggested words |
| ------------------------------------------ | :------: | :-------------: |
| Different-word questions found (of 6)      |    2     |        2        |
| Same-word questions found (of 6)           |  **6**   |        5        |
| Sealed questions found, both kinds (of 6)  |  **5**   |        3        |
| Made-up questions found, both kinds (of 6) |    3     |      **4**      |
| Test 13: passage found                     |    No    |       No        |
| Tests 5, 6, 8, 9 passed                    |  4 of 4  |     4 of 4      |

**My decision.** Undo. The net gain on different-word questions was 0, and my rule says Undo at 0 or less.

**How sure I am.** Sure that it met the rule. Not sure about the idea itself: the way the two searches were combined probably pushed good passages out, and my sealed questions weren't as different as planned.

**What I learned.** Adding AI suggestions can hurt when they outweigh the applicant's own words. Today's search does well when a question uses my words, and poorly when it doesn't.

---

## 1. Predictions

Locked at 11:50 AM, before coding. The counts file is from 12:03 PM.

| | I predicted (mine) | Result |
|---|:---:|:---:|
| Different words: Baseline / Experiment 3 (of 6) | 3 / 6 | 2 / 2 |
| Same words: Baseline / Experiment 3 (of 6) | 6 / 6 | 6 / 5 |
| Test 13 | Pass | Fail |
| Tests that newly fail | None | None |

I changed the first row twice before the lock: from 5 / 6, then 6 / 6, to 3 / 6. I changed it after Claude Code explained that the Baseline only matches words. The card keeps all three.

**What this shows:** I was close on the Baseline and on the safety checks, and far too hopeful about the suggestions.

---

## 2. What I tested

**The one change:** Claude suggests up to 8 other words from the question alone, never from my documents. Apply searches twice, combines the two rankings, and still keeps 4 passages.

| Questions                                   | Written by                                                                          | Searched                     | Passages |
| ------------------------------------------- | ----------------------------------------------------------------------------------- | ---------------------------- | :------: |
| 6 made up (3 different words, 3 same words) | Claude Code, saved before the search was coded                                      | Test 13's invented documents |    26    |
| 6 sealed (3 and 3)                          | Gemini's suggestions based on my own materials: 2 kept, 4 edited by me, 0 rewritten | My own 4 documents           |    77    |

**Which AI helped, and how (mine):** Gemini suggested sealed questions based on my own materials, which I then checked and revised. 

**How it was scored:** code checked whether the marked passage was in the top 4. The Baseline's search is exact, so it ran once. Suggestions vary, so Experiment 3 ran three times, and a question counted as found in at least 2. All 36 suggestions could be read. I judged only tests 5, 6, 8, and 9; code had already failed 13.

**My rule, locked before coding:**

| Decision | When |
|---|---|
| Inconclusive | The Baseline already finds 5 or 6 different-word questions, or all 3 sealed ones |
| Undo | The net gain on different-word questions is 0 or less, or another harm on the card happens |
| Keep | The net gain is 2 or more, including 1 sealed, with no same-word losses or new failures |
| Revise | Anything else |

The full rule is on the [Experiment 3 card](<../evidence/05 Experiment 3/Experiment 3 card.md>).

**Other requests didn't change.** The Baseline, Experiment 1, and Experiment 2 requests match their frozen versions, and all 48 logged runs replay identically (audit).

---

## 3. Results

| Question | Type | Words shared with its passage | Baseline | Experiment 3 (runs of 3) |
|---|---|:---:|:---:|:---:|
| MD1, MD2 | Different, made up | 0 | Missed | 0, 0 |
| MD3 | Different, made up | 0 | Missed | **2, found** |
| MS1, MS2, MS3 | Same, made up | 5, 5, 6 | Found | 3, 3, 3 |
| D1 | Different, sealed | 4 | Found | **0, lost** |
| D2 | Different, sealed | 2 | Missed | **2, found** |
| D3 | Different, sealed | 3 | Found | **0, lost** |
| S1 | Same, sealed | 2 | Found | **0, lost** |
| S2, S3 | Same, sealed | 10, 8 | Found | 3, 3 |

**The two halves disagree.** On invented text the change gained one (MD3) and lost none. On my own documents it gained one (D2) and lost three (D1, D3, S1).

### What improved (draft)
- It found MD3 and D2, which the Baseline missed.

### What got worse (draft)
- D1, D3, and S1 were found by the Baseline and missed in all three runs.
- Each search needed an extra request, about one second.

### What stayed the same
- Tests 5, 6, 8, and 9 passed, and test 13 still failed.

### What I noticed, and what surprised me (mine)
____

---

## 4. What happened inside (audit)

**How the rankings were combined.** Each passage earns 1 ÷ (60 + its place) from each list. A passage that is first by my words but absent from the suggested list scores 0.016. One that is 20th in both scores 0.025, and wins. Passages in both lists beat a strong match in one.

**A made-up check.** A passage placed **first** by the applicant's own words was dropped after combining.

**Is that why three passages were lost?** It's a likely cause. I can't confirm it, because the sealed questions and passages are private, and I haven't traced those runs. The three losses happened in all three runs, which fits a fixed cause better than chance. *Claude Code chose this method, and I locked it.*

**Test 13.** Its passage shares no searched words with the question. The suggestions in that run didn't reach it.

---

## 5. What limits this result

| Weakness | Effect |
|---|---|
| My sealed "different-word" questions shared 4, 2, and 3 words, though the plan was 0 or 1. Apply warned me | The Baseline found two of them, so they weren't a fair test of its blind spot |
| S1 shared 2 words, though same-word meant 3 or more | It's a weak same-word question |
| Claude Code's three made-up different-word questions all shared 0 words | The Baseline couldn't find any, so there was no middle ground |
| Another AI suggested the sealed questions | Its wording may have shaped them |
| I judged tests 5, 6, 8, and 9 quickly: under 4 minutes covered the runs and the judging | A slower look might differ |
| 12 questions, one person's documents | A direction, not proof |

Nothing made the run invalid. My rule judged what I entered, so the result stands.

**Was my rule a good one? (draft)** Yes, mostly. It closed the flaw in Experiment 2's rule, where Keep became impossible, and the sealed requirement stopped invented text from deciding the result. It didn't require the sealed questions to meet the word-sharing plan. I'd add that.

---

## 6. What I decided, and the recommended next step

**Decision:** Undo. I keep the Baseline's search.

**Could it be chance?** The different-word total tied, and each gain is one question. The three losses are steadier. This shows no benefit for this design, and some harm on my documents. It doesn't show that suggested words can't help.

### Recommendation (draft)

**Next: let the applicant choose the extra words, and always show the passage behind a question.**

1. **Search by my words first.** Passages my own words find keep their places.
2. **If the result looks thin, offer Claude's suggested words as choices.** I pick any that fit. Nothing is added without me.
3. **Fill only the remaining places** with passages that the chosen words find.
4. **Show the passage under every question,** and say when no passage matches well.

| Why | Evidence |
|---|---|
| Suggestions shouldn't outweigh my words | D1, D3, and S1 were lost when they had equal weight |
| Suggestions can reach what I miss | MD3 and D2 |
| A silent failure is the most serious one | Test 13: Claude asked a confident question about an unrelated document |
| I'm the best check | My approval of each change caught what code missed in the Baseline |
| It fits the product | *The AI asks, I write, the AI checks* |

**What it wouldn't fix:** the writing itself. It improves what Apply finds and how I check it.

**How I'd test it:** a new card with locked rules, new sealed questions that share 0 or 1 words, and the same documents. Measure: passages found, losses (none allowed), and how often I choose a suggestion. Compare with the Baseline. I'd change nothing now, since choosing a fix from these questions and rerunning them would fit the test to the fix.

**Other candidates, in order:**

| Change | Problem it answers | Why it's not first |
|---|---|---|
| Keep the claims list away from the writer | 16 of 21 claims copied in the Baseline | Affects writing more than search. It's the next experiment I'd run |
| Let me write notes about what to avoid | AI-sounding patterns | Voice notes showed no benefit; needs real-life testing |
| Better automatic combining | The flaw above | It would still act without me |

**When:** after December 9. The real section, the surprise attack, and the memo come first.

---

## 7. What I learned

1. **What I expected:** more passages found, with none lost.
2. **What happened, and where the proof is:** the totals tied, and three good passages were lost. The proof is in `evidence/05 Experiment 3`.
3. **What my measures got right and wrong (draft):** code could score search without my judgment, and the sealed questions kept invented text from deciding. But the questions I sealed didn't match the plan, and nothing stopped me from locking them.
4. **What I would keep (draft):** the sealed questions, the locked rule with an Inconclusive case, and a separate count for my own documents.
5. **What is still unproven:** whether better combining or chosen words would help; whether finding a passage leads to a better question or section; and whether other writers would find the same.
6. **What this says about the product (draft):**
   - **Desirability:** *Assumed:* that I'd want Apply to search in other words. Not tested.
   - **Feasibility:** *Easy:* asking Claude for words. *Hard:* combining them without losing good matches.
   - **Viability:** each question costs one more request, about a second.

**All three experiments ended in Undo,** each for a different reason: small changes kept words but read choppier, voice notes didn't beat the Baseline, and suggested words outweighed mine. The Baseline held up each time.

**One sentence for class (mine):** ____

**Limits of this test:** I'm the only writer and judge. Claude Code built the app, wrote the made-up questions, drafted the rule's options, chose the combining method, and drafted parts of this report.

---

## Evidence checklist

- [x] Rules and predictions locked before coding: `evidence/05 Experiment 3/Experiment 3 card - rules and predictions as locked before coding.md`
- [x] Made-up questions saved before coding: `evidence/05 Experiment 3/Made-up questions - fixed before coding.md`
- [x] Card with results: `evidence/05 Experiment 3/Experiment 3 card.md`
- [x] Counts, no private text: `evidence/05 Experiment 3/apply-experiment3-counts.md`
- [x] Frozen version: `app-versions/1.6 Experiment 3/`
- [ ] Fill in the lines marked (mine), and check everything marked (draft)
- [ ] Screenshot of the results (counts only)
- [ ] My sealed questions moved to folder 07, after the test
