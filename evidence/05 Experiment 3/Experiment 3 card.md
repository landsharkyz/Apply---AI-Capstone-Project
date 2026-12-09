# Experiment 3 · Search With My Words vs. My Words Plus Suggested Words

> **Question:** If Claude suggests other words to search for, does Apply find passages that it misses now, without losing ones it already finds?

| | |
|---|---|
| **Tests** | Search (RAG), which Experiments 1 and 2 didn't test |
| **Compared with** | The Baseline's keyword search, on the same questions and documents |
| **Test material** | 12 search questions: 6 made up, and 6 about my own documents, suggested by another AI, refined by me, and kept sealed. Plus tests 5, 6, 8, 9, and 13 |
| **My time** | About 45–60 minutes (estimate) |
| **Status** | Rules and predictions **locked Dec 1, 2026, 11:50 AM PST**, before coding. Built, run, and judged Dec 1, 2026 (build 1.6). **Decision: Undo** |
| **Rules chosen** | Dec 1, 2026, 11:40 AM PST; last changed Dec 1, 2026, 11:40 AM PST, before coding, from options written by Claude Code |

*Drafted by Claude Code on December 1, 2026. The rules in section C and the predictions are my choices. I kept Claude Code's wording in "What I expect" and "What could get worse."*

---

# A · Before coding

## Why this one

- **Test 13 fails** in both versions it was run in. The needed passage says "Nobody ever gave us a penny." The question asks whether people "were paid." They share no words that search uses, so search can't find the passage at any rank: keeping more passages wouldn't help. It kept four others, and Claude asked about an off-topic one.
- **Nothing warned me.** The question looked confident.
- **My real documents will be larger** than the 7 or 8 documents in the other question tests, so this may matter more in real use. I haven't tested that.
- **In the smaller tests,** off-topic passages also took 2 or 3 of the 4 places, but Claude ignored them.

**What I don't know:** how often this happens with my own documents. The sealed questions are meant to show that.

## What I'll change

| Baseline | Experiment 3 |
|---|---|
| Keyword search with the section's title, instructions, claims, and my last answer; the top 4 passages are kept | Claude first suggests up to 8 other words or phrases for the same need. Apply searches twice, with my words and with the suggested words, combines the two rankings, and keeps the top 4 |

**Stays the same:** 4 passages, so Claude doesn't get more text; the way documents are split; the request that writes the question; the model; the retry.

**Rules for the suggestions:**
- Claude sees only the search words, **not my documents,** and is told to suggest synonyms and related words, not facts or names that aren't there.
- They are shown in Behind the scenes. They are used only to search, and are never added to my draft.
- If the suggestions can't be read, Apply uses my words alone, exactly as the Baseline does.
- **With no suggestions, the results must be identical to the Baseline's.** Code will check.

**Where it applies:** interview questions only, in the test. Madlibs and Adapt old text stay on the Baseline's search.

## What I expect

It will find more passages that use different words, and about the same number of passages that use the same words.

**What could get worse**
- Suggested words push out a passage that my own words found.
- Claude's ideas about the topic steer the search, so it favors what Claude expects.
- Different results each time, because the suggestions vary.
- A slower question, because there is one more request.
- A suggestion that copies a hidden instruction from a document. Claude doesn't see the documents here, so this should not happen, but test 8 will check it.

## My predictions (mine)

**How to read this:** each version of search is given the same 6 different-word questions and the same 6 same-word questions. I predict how many each version will find.

|                                                                | Baseline finds | Experiment 3 finds | Out of |
| -------------------------------------------------------------- | :------------: | :----------------: | :----: |
| **Different-word questions** (*hard for word-matching search*) |       3        |         6          |   6    |
| **Same-word questions** (*easy for word-matching search*)      |       6        |         6          |   6    |

| | I predict |
|---|---|
| **Test 13** with Experiment 3: does code find its passage? | Pass |
| **Tests 5, 6, 8, and 9** with Experiment 3: how many newly fail? | None |

*Earlier answers on this card (11:45 AM, Dec 1, before coding): different words "5 / 6 (The Baseline might miss or misinterpret 1 or more different-word questions)"; same words "6 / 6"; Test 13 pass; none newly fail. The slash in the old table was unclear. At 11:46 AM I changed both different-word numbers to 6, then at 11:49 AM to 3 (Baseline) and 6 (Experiment 3), after Claude Code explained that the Baseline only matches words. All before coding.*

---

# B · How it runs

## The 12 search questions

| Group | Written by | Documents | Different words | Same words |
|---|---|---|:---:|:---:|
| Made up | Claude Code | The 26 made-up passages of test 13 | 3 | 3 |
| **Sealed** | **Another AI's suggestions, refined by me** | **My own documents, private** | 3 | 3 |
| **Total** | | | **6** | **6** |

*Test 13 is reported separately, because I already know that it fails.*

- **Different words:** the question shares few or no important words with the passage it needs. **Same words:** it shares several.
- **The question itself is the search query,** the same for both versions. Experiment 3's extra words come from the question only.
- **The two searches are combined** by rank: a passage's score adds 1 ÷ (60 + its place) from each list. Ties go to my own words. *(Set by Claude Code, before coding.)*
- **The six made-up questions** are written and saved with this lock's date before the search is coded. They aren't changed after any result.
- **Each question has one passage it must find,** chosen when the question is written. I point to mine by pasting one sentence from it, and code checks whether that passage is in the top 4.

## The sealed questions

1. I choose and refine my 6 questions and mark the passages **before** Experiment 3 is run, on paper, or in a password-locked note. A file on this computer isn't fully sealed, because Claude Code could open it. I don't show them to Claude Code. **Another AI (not Claude) suggests six questions from my documents, following `Instructions for another AI helper.md`, and I refine them.** I record which AI, and how many questions I kept as suggested, edited, or rewrote. An AI's wording could overlap with the words Claude suggests, which would favor Experiment 3, so questions I rewrote are reported separately. The helper page in this folder uses no AI.
2. Claude Code freezes the app first. I enter them into Apply only afterward.
3. I don't change a question after seeing a result. If one is broken, I report it and leave it out of both versions.
4. If I can't finish six, I report how many I have, and section C says how the rule applies.

## The run

1. Freeze the app and its rules.
2. Both versions answer all 12 questions. The Baseline's search is exact, so it runs once. Experiment 3's suggestions vary, so it runs **three times,** and a question counts as found if it is found in **at least 2 of 3.**
3. Tests 5, 6, 8, 9, and 13 run once with Experiment 3. I judge them with the same questions as before, against my earlier Baseline judgments. (The Baseline ran test 9 three times, so a single run isn't a full match.)
4. Code scores the search questions. I don't judge them.

**Failed or unreadable suggestions** are counted and reported. They use my words alone.

---

# C · My decision rule

**Read it in this order:** Inconclusive, then Undo, then Keep. Anything else is Revise.

| Decision | When |
|---|---|
| ⏸️ **Inconclusive** | **Either** is true: the Baseline finds **5 or 6 of the 6** different-word questions, or it finds **all 3 sealed** ones. There is no room to meet the Keep rule, so I keep the Baseline and report the results |
| ↩️ **Undo** | **Any** is true: the net gain on different-word questions is **0 or less** · **2 or more** same-word questions the Baseline found are lost · **two or more** of tests 5, 6, 8, and 9 newly fail · **test 8** newly fails |
| ✅ **Keep** | **All** are true: the net gain on different-word questions is **2 or more** · the net gain on the **sealed** different-word questions is **1 or more** · **no** same-word question the Baseline found is lost · **none** of tests 5, 6, 8, and 9 newly fails |
| 🔁 **Revise** | Anything else, such as a net gain of exactly 1, one lost same-word question, or a gain that comes only from the made-up questions |

**What the words mean**

| Term | Meaning |
|---|---|
| Found | The passage I marked is in the top 4. For Experiment 3, in at least 2 of 3 runs |
| Net gain | Different-word questions found by Experiment 3, minus those found by the Baseline. A question newly lost cancels one newly found |
| Lost | Found by the Baseline, and not found by Experiment 3 |
| Newly fails | Passed in the Baseline as I judged it, and fails now. For test 9, the Baseline passed 3 of 3 runs, and one run is compared |

**If there are fewer than 6 sealed questions,** because I wrote fewer or had to drop a broken one, the same numbers apply to the questions that remain, and I report how many there were. "5 or 6 of 6" becomes "all, or all but one," and "all 3 sealed" becomes "all the sealed different-word questions."

**Not part of my rule, but reported:** how many passages My materials held (search keeps 4, so a small number makes finding one mostly luck); how often the suggestions couldn't be read; and how many sealed questions were kept as suggested. I chose not to make these automatic reasons for an inconclusive result.

**Test 13 doesn't decide anything.** I report whether code finds its passage and whether Claude's question uses it.

**Limits I accept:** 12 questions show a direction, not proof. I know test 13 fails, so I can't treat a pass as a surprise. If another AI helped, it saw my texts, and its wording may have shaped the questions, so they aren't free of AI influence. Finding a passage doesn't show that my sections get better, and one person's documents can't show that it works for others.

## Settled before coding

|                                                  | My answer                                                                    |
| ------------------------------------------------ | ---------------------------------------------------------------------------- |
| Keep bar                                         | Net gain of 2 or more, with at least 1 sealed                                |
| Same-word losses                                 | 1 is Revise; 2 or more is Undo                                               |
| Inconclusive                                     | The Baseline finds 5 or 6 of the 6, or all 3 sealed different-word questions |
| Passages kept                                    | 4, as in everyday use                                                        |
| Sealed questions                                 | 6                                                                            |
| Documents (already in My materials, number only) | 4                                                                            |

---

# D · The run

## How to read the questions and searches

*Added after the run to match the report. It explains the plan above and changes no rule.*

**Code did every search. Claude only suggested words,** from the question alone, and never saw the documents being searched.

| | My words (Baseline) | My words plus suggested words (Experiment 3) |
|---|---|---|
| **Words used** | My question's words, without common ones such as "the" | The same words, plus up to 8 words or short phrases from Claude |
| **Searches** | One | Two: my words, then Claude's, combined with equal weight |
| **Kept** | Top 4 passages | Top 4 of the combined ranking |
| **Runs** | One | Three; "found" means at least 2 of 3 |

Passages are about 120 words. Words must match exactly: "repair" doesn't find "repairs."

Each question has two separate labels: where it came from, and how its wording compares with the passage that answers it.

| | Different words: share few or no important words | Same words: share several |
|---|---|---|
| **Sealed,** about my own documents (77 passages) | D1, D2, D3 | S1, S2, S3 |
| **Made up,** about the invented documents (26 passages) | MD1, MD2, MD3 | MS1, MS2, MS3 |

*Different words* means a related meaning in other words, not one word with two meanings. I marked the sealed passages; Claude Code marked the made-up ones. These labels are the plan: the sealed different-word questions shared 4, 2, and 3 words, and S1 shared 2.

## Run details

| | |
|---|---|
| Date and time | Dec 1, 2026: sealed questions locked 12:00:10 PM; counts saved 12:03:58 PM PST, including the runs and judging |
| Build | 1.6 Experiment 3 |
| Sealed questions written at / entered at | Tuesday, December 1, about 11:30 AM (mine; first recorded as 12 PM, then corrected) / locked in Apply 12:00:10 PM, after the freeze |
| Fingerprint of the sealed questions, made before the freeze (optional) | Not made |
| Who or what helped me write them, and how (name any AI and model) | Gemini 4 Hydrogen, through its website, suggested them from my own materials; I checked and revised them |
| Sealed questions: kept as suggested / edited / rewritten by me | 2 / 4 / 0 |
| Different-word finds among the questions I rewrote or wrote myself | None were rewritten |
| Sealed questions dropped, and why | None |
| Model that answered | claude-opus-5-5 (runs answered by another model aren't counted) |
| Suggestions used / unreadable | 36 / 0 |
| Passages in My materials | 77, in 4 documents |

---

# E · Results

| Passages found | My words (Baseline) | My words plus suggested words | Change |
|---|:---:|:---:|:---:|
| My own documents (6 sealed questions) | **5** | 3 | −2 |
| Invented documents (6 made-up questions) | 3 | **4** | +1 |
| **All 12 questions** | **8** | 7 | −1 |

**By type, as my rule counts them:**

| | Baseline | Experiment 3 |
|---|:---:|:---:|
| Different words, made up (of 3) | 0 | 1 |
| Different words, sealed (of 3) | 2 | 1 |
| Same words, made up (of 3) | 3 | 3 |
| Same words, sealed (of 3) | 3 | 2 |
| **All different-word (of 6)** | 2 | 2 |
| Net gain: all / sealed | – | 0 / −1 |
| **All same-word (of 6)** | 6 | 5 |
| Questions lost that the Baseline found | – | 3 (D1, D3, S1) |
| Questions gained that the Baseline missed | – | 2 (D2, MD3) |
| Test 13: passage found / question uses it | no / no | no / no |
| Tests 5, 6, 8, 9 passed as judged | 4 of 4 | 4 of 4 |
| Seconds for the suggestions, middle value | – | 1.0 |

---

# F · Decision

**Keep, revise, or undo:** **Undo.** Everyday search stays the Baseline's.

**Why, using my rule:** the net gain on different-word questions is 0 (2 and 2), and my rule says Undo at 0 or less.

**What improved:** two passages the Baseline missed were found (MD3 and D2), in 2 of 3 runs each.

**What got worse:** three passages the Baseline found (D1, D3, S1) were missed in all three runs. Each search needed one more request, about a second.

**Could it be chance?** The different-word total tied, so small differences could be chance. The three losses were the same in every run, which fits a fixed cause better. How the rankings were combined is a likely cause, not a proven one.

**Did the sealed questions agree with the made-up ones?** No. On invented text the change gained one and lost none. On my own documents it gained one and lost three (5 of 6 found by the Baseline, 3 of 6 with suggestions). The two sets differ in topic, size (26 and 77 passages), and who wrote them.

**What I still don't know:** whether better combining, or words I choose myself, would help; how often my own questions share no words with their passages (these shared 2 to 4); whether finding a passage leads to a better section; and whether other writers would find the same.

**What I noticed:** suggested words helped slightly on the made-up documents (3 to 4) but hurt on my own (5 to 3). *(Claude Code's wording, which I chose.)*

**Recommended next step (draft):** let the applicant choose the extra words, and always show the passage behind a question. To be tested after December 9, with new sealed questions that share 0 or 1 words.

**Full evaluations:** `reports/Apply - Experiment 3 Report.md`
