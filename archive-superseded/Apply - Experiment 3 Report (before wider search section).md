# Experiment 3 Report · Search With My Words vs. My Words Plus Suggested Words

*If Claude suggests other words to search for, does Apply find passages that it misses now, without losing ones it already finds?*

**Name:** Faye Yan Zhang
**Run:** December 1, 2026
**Build:** 1.6, compared with the Baseline
**Decision:** Undo, by my rule. Everyday search stays the Baseline's

> **How this report was made:** the predictions, rules, sealed questions, and test judgments are mine. Results come from the counts file, and Claude Code recomputed the totals. **(mine)** marks what I must write, **(audit)** marks what Claude Code found, and **(draft)** marks wording I haven't confirmed. Claude Code hasn't seen my sealed questions or documents, so none are quoted here. Claude Code drafted parts of this report based on real experiment results, but all reviews and edits are my own. 

---

## Summary

**The problem.** Apply's search matches words, not meanings. In test 13 it missed the passage it needed, and nothing warned me.

**What I tried.** Claude suggested up to 8 extra words with the same meaning for each question. Apply's code then searched passages with my words and with Claude's words, and combined the results. **Claude never searched or saw the documents being searched.**

**What happened.** Each of 12 questions had one passage to find in the top 4.

| Passages found | My words (Baseline) | My words plus suggested words | Change |
|---|:---:|:---:|:---:|
| My own documents (6 sealed questions) | **5** | 3 | −2 |
| Invented documents (6 made-up questions) | 3 | **4** | +1 |
| **All 12 questions** | **8** | 7 | −1 |

**My decision: Undo.** My rule counts the six questions planned to share few or no important words with the passages that answer them (three sealed, three made up). Both versions found 2 of those 6, and a net gain of 0 means Undo.

**How sure I am.** Sure that the result met the rule for Undo. Not sure about the idea itself: the way the two searches were combined may be what hurt, and my sealed questions weren't as different from their passages as planned.

**What I learned.** AI suggestions can hurt when they count as much as the applicant's own words.

---

## 1. Predictions

Locked at 11:50 AM, before coding. The counts file is from 12:03 PM.

| | I predicted (mine) | Result |
|---|:---:|:---:|
| Different words: Baseline / Experiment 3 (of 6) | 3 / 6 | 2 / 2 |
| Same words: Baseline / Experiment 3 (of 6) | 6 / 6 | 6 / 5 |
| Test 13: passage found | Pass | Fail |
| Tests that newly fail | None | None |

*I changed the first row twice before the lock: from 5 / 6, then 6 / 6, to 3 / 6, after Claude Code explained that the Baseline only matches words. The card keeps all three.*

**What this shows:** I was close on the Baseline and the safety checks, and far too hopeful about the suggestions.

---

## 2. What I tested

### What was searched

Apply split each document into separate passages of about 120 words each.

| Questions | Written by                                                                            | Documents searched           | Passages created |
| --------- | ------------------------------------------------------------------------------------- | ---------------------------- | :--------------: |
| 6 sealed  | Suggested by Gemini 4 Hydrogen from my materials: 2 kept, 4 edited by me, 0 rewritten | My own 4 documents           |        77        |
| 6 made up | Claude Code, saved before the search was coded                                        | Test 13's invented documents |        26        |

**Which AI helped, and how (mine):** Gemini 4 Hydrogen, through its website, suggested sealed questions based on my own materials, which I then checked and revised. 

![[screenshots/experiment-3-questions.png]]

### The four kinds of questions

Each question has two separate labels: **where it came from** (sealed or made up), and **how its wording compares with the passage that answers it** (different or same words).

| | Different words: share few or no important words | Same words: share several |
|---|---|---|
| **Sealed,** about my own documents | D1, D2, D3 | S1, S2, S3 |
| **Made up,** about the invented documents | MD1, MD2, MD3 | MS1, MS2, MS3 |

Two made-up examples:

| | Question | Passage that answers it | Important words they share |
|---|---|---|---|
| **Different words** (MD1) | *How does literature inform the project?* | *"The poem repeats the place names in the forecast."* | None, though a poem is literature |
| **Same words** (MS1) | *What does each keeper's logbook in the lighthouse archive describe?* | *"Each keeper left a logbook describing weather, oil, and visitors."* | Several, such as *keeper* and *logbook* |

"Different words" means a related meaning in other words. It doesn't mean one word with two meanings, such as a river *bank* and a money *bank*.

*These labels are the plan. Some sealed questions didn't fully match it (section 5).*

### How each version searched

| | My words (Baseline) | My words plus suggested words (Experiment 3) |
|---|---|---|
| **Words used** | My question's words, without common ones such as "the" | The same words, plus up to 8 words or short phrases from Claude |
| **What Claude saw** | Nothing | Only the question |
| **Searches, both done by code** | One | Two: my words, then Claude's |
| **Ranking** | More matching words, especially rare ones, rank higher | The two rankings are combined with equal weight |
| **Kept** | Top 4 passages | Top 4 of the combined ranking |
| **Runs** | One, because it gives the same result each time | Three, because suggestions vary |
| **"Found" means** | The marked passage is in the top 4 (I marked the sealed ones; Claude Code marked the made-up ones) | The same, in at least 2 of 3 runs |

Words must match exactly: "repair" doesn't find "repairs."

> **Example (MD1):** the Baseline looks for *literature*, *inform*, and *project*, which aren't in the passage. A suggested word such as *poem* would match. *(That suggestion is only an illustration. In the run, MD1 was still missed.)*

**In everyday use,** search looks for the section name, the funder's instructions, my listed claims, and my last question and answer. Claude then writes a question from the passages that code found. The 12 questions here tested only the finding step.

### My rule, locked before coding

| Decision | When (read in this order) |
|---|---|
| Inconclusive | The Baseline finds 5 or 6 different-word questions, or all 3 sealed ones |
| Undo | The net gain on different-word questions is 0 or less, or another harm on the card happens |
| Keep | The net gain is 2 or more, including 1 sealed, with no same-word losses or new failures |
| Revise | Anything else |

The full rule is on the [Experiment 3 card](<../evidence/05 Experiment 3/Experiment 3 card.md>). Tests 5, 6, 8, 9, and 13 also ran once. Code scored the searches and test 13; I judged tests 5, 6, 8, and 9.

---

## 3. Results

**Net gain, different words: 2 − 2 = 0, so Undo.**

| What my rule counts | Baseline | Experiment 3 | Change |
|---|:---:|:---:|:---:|
| Different words, all | 2 of 6 | 2 of 6 | **0** |
| Different words, sealed only | 2 of 3 | 1 of 3 | −1 |
| Same words, all | 6 of 6 | 5 of 6 | −1 |
| Tests 5, 6, 8, 9 passed | 4 of 4 | 4 of 4 | 0 |

Test 13's passage was missed by both. It isn't part of the rule.

### Each question

*D = different words, S = same words. M in front = made up; no M = sealed.*

| Question | Words shared with passage | Baseline | Experiment 3 | Result |
|---|:---:|:---:|:---:|---|
| **My own documents** | | **5 of 6** | **3 of 6** | **1 gained, 3 lost** |
| D1 | 4 | Found | 0 of 3 runs | ❌ Lost |
| D2 | 2 | Missed | 2 of 3 runs | ✅ Gained |
| D3 | 3 | Found | 0 of 3 runs | ❌ Lost |
| S1 | 2 | Found | 0 of 3 runs | ❌ Lost |
| S2 | 10 | Found | 3 of 3 runs | Still found |
| S3 | 8 | Found | 3 of 3 runs | Still found |
| **Invented documents** | | **3 of 6** | **4 of 6** | **1 gained, 0 lost** |
| MD1 | 0 | Missed | 0 of 3 runs | Still missed |
| MD2 | 0 | Missed | 0 of 3 runs | Still missed |
| MD3 | 0 | Missed | 2 of 3 runs | ✅ Gained |
| MS1 | 5 | Found | 3 of 3 runs | Still found |
| MS2 | 5 | Found | 3 of 3 runs | Still found |
| MS3 | 6 | Found | 3 of 3 runs | Still found |

**Cost:** one extra request per search, about one second. All 36 suggestions could be read.

### What I noticed, and what surprised me 
- Suggested words helped slightly on the made-up documents (3 to 4) but hurt on my own (5 to 3). 

![[screenshots/experiment-3-results.png]]

---

## 4. What likely went wrong (audit)

The two searches counted equally. A passage that did fairly well in **both** could beat one that did best with **my words** alone.

This happened in a small made-up search that Claude Code tried. It **probably** explains D1, D3, and S1, which my words found and the combined search missed in every run. It isn't proven, because nobody traced those runs.

**Test 13:** its passage shares no words with the search. The suggested words didn't bring it into the top 4.

**Who chose this way of combining?** Claude Code, before coding, and I locked it on the card. *(Each passage earns 1 ÷ (60 + its rank) from each list, and the points are added.)*

---

## 5. What limits this result

| Weakness | Effect |
|---|---|
| My sealed different-word questions shared 4, 2, and 3 words. The plan was 0 or 1, and Apply warned me | The Baseline found two of them, so they weren't a fair test of its blind spot |
| S1 shared 2 words; same-word meant 3 or more | It's a weak same-word question |
| The made-up different-word questions all shared 0 words | The Baseline couldn't find any, so there was no middle ground |
| Another AI suggested the sealed questions | Its wording may have shaped them |
| The runs and my judging of tests 5, 6, 8, and 9 took under 4 minutes | A slower look might differ |
| 12 questions, one person's documents | A direction, not proof |
| I'm the only writer and judge. Claude Code built the app, wrote the made-up questions, drafted the rule's options, and chose the combining method | Neither of us is independent |

Nothing made the run invalid. My rule judged what I entered, so the result stands.

**Was my rule a good one?** Mostly. It fixed the flaw in Experiment 2's rule, where Keep became impossible, and it required a gain on my own documents. It didn't require the sealed questions to meet the word-sharing plan. I'd add that.

---

## 6. Decision and next step

**Decision: Undo.** I keep the Baseline's search.

**Could it be chance?** The different-word total tied, and each gain is one question found in 2 of 3 runs. The three losses were the same in every run. This shows no benefit for this design and some harm on my documents. It doesn't show that suggested words can't help.

### Recommendation 

**Let the applicant choose the extra words, and always show the passage behind a question.**

1. **Search with my words first.** Passages they find keep their places.
2. **If the result looks thin, offer Claude's words as choices.** Nothing is added without me.
3. **Fill only the remaining places** with passages that the chosen words find.
4. **Show the passage under every question,** and say when no passage matches well.

| Why | Evidence |
|---|---|
| Suggestions shouldn't outweigh my words | D1, D3, and S1 were lost with equal weight |
| Suggestions can reach what I miss | MD3 and D2 |
| A silent failure is the most serious one | Test 13: a confident question about an unrelated document |
| I should be the check | My approval of each change caught what code missed in the Baseline |

**How I'd test it:** a new card with locked rules, the same documents, and new sealed questions that share 0 or 1 words. I'd measure passages found, losses (none allowed), and how often I choose a suggestion. I won't adjust the search and rerun these same questions, because that would fit the test to the fix.

**When:** after December 9. The real section and the memo come first.

**Other candidates:**
- **Keep the claims list away from the writer** (16 of 21 claims were copied in the Baseline). It affects writing more than search, and it's the next experiment I'd run.
- **Notes about what to avoid,** for AI-sounding patterns. Voice notes showed no benefit, so this needs real use.
- **Better automatic combining.** It would still act without me.

---

## 7. What I learned

1. **What I expected:** more passages found, with none lost.
2. **What happened:** different-word totals tied, and three passages the Baseline found were lost. The proof is in `evidence/05 Experiment 3`.
3. **What my measures got right and wrong:** code could score search without my judgment, and a separate count for my own documents kept invented text from deciding. But nothing stopped me from locking questions that didn't match the plan.
4. **What I would keep:** sealed questions, and a locked rule with an Inconclusive case.
5. **What is still unproven:** whether better combining or chosen words would help; whether finding a passage leads to a better section; and whether other writers would find the same.
6. **What this says about the product:**
   - **Desirability:** *Assumed:* that I'd want Apply to search in other words. Not tested.
   - **Feasibility:** *Easy:* asking Claude for words. *Hard:* combining them without losing good matches.
   - **Viability:** one more request for each question, about a second.

**All three experiments ended in Undo,** for different reasons: small changes kept words but read choppier, voice notes didn't beat the Baseline, and suggested words found no more than my own words did.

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
