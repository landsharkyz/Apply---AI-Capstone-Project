# Experiment 3 · Search With My Words vs. My Words Plus Suggested Words

> **Question:** If Claude suggests other words to search for, does Apply find passages that it misses now, without losing ones it already finds?

| | |
|---|---|
| **Tests** | Search (RAG), which Experiments 1 and 2 didn't test |
| **Compared with** | The Baseline's keyword search, on the same questions and documents |
| **Test material** | 12 search questions: 6 made up, and 6 about my own documents, suggested by another AI, refined by me, and kept sealed. Plus tests 5, 6, 8, 9, and 13 |
| **My time** | About 45–60 minutes (estimate) |
| **Status** | **DRAFT. Not approved, not locked, nothing coded** |
| **Rules chosen** | ____ (date and time, before coding) |

*Drafted by Claude Code on December 1, 2026. Everything marked (suggested) is for me to accept or change.*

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

## What I expect (suggested)

It will find more passages that use different words, and about the same number of passages that use the same words.

**What could get worse** (suggested)
- Suggested words push out a passage that my own words found.
- Claude's ideas about the topic steer the search, so it favors what Claude expects.
- Different results each time, because the suggestions vary.
- A slower question, because there is one more request.
- A suggestion that copies a hidden instruction from a document. Claude doesn't see the documents here, so this should not happen, but test 8 will check it.

## My predictions (mine)

| | I predict |
|---|---|
| Different-word questions found, Baseline / Experiment 3 (of 6) | ____ / ____ |
| Same-word questions found, Baseline / Experiment 3 (of 6) | ____ / ____ |
| Test 13, by code | ____ |
| Tests that newly fail (of 5, 6, 8, 9) | ____ |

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
- **Each question has one passage it must find,** chosen when the question is written. I point to mine by pasting one sentence from it, and code checks whether that passage is in the top 4.

## The sealed questions

1. I choose and refine my 6 questions and mark the passages **before** Experiment 3 is run, on paper, or in a password-locked note. A file on this computer isn't fully sealed, because Claude Code could open it. I don't show them to Claude Code. **Another AI (not Claude) suggests six questions from my documents, following `Instructions for another AI helper.md`, and I refine them.** I record which AI, and how many questions I kept as suggested, edited, or rewrote. An AI's wording could overlap with the words Claude suggests, which would favor Experiment 3, so questions I rewrote are reported separately. The helper page in this folder uses no AI.
2. Claude Code freezes the app first. I enter them into Apply only afterward.
3. I don't change a question after seeing a result. If one is broken, I report it and leave it out of both versions.
4. If I can't finish six, I report how many I have. The rule is judged on the questions that exist.

## The run

1. Freeze the app and its rules.
2. Both versions answer all 12 questions. The Baseline's search is exact, so it runs once. Experiment 3's suggestions vary, so it runs **three times,** and a question counts as found if it is found in **at least 2 of 3.**
3. Tests 5, 6, 8, 9, and 13 run once with Experiment 3. I judge them with the same questions as before, against my earlier Baseline judgments. (The Baseline ran test 9 three times, so a single run isn't a full match.)
4. Code scores the search questions. I don't judge them.

**Failed or unreadable suggestions** are counted and reported. They use my words alone.

---

# C · My decision rule (suggested; I must set it before coding)

| Decision | When |
|---|---|
| ✅ **Keep** | **All** are true: Experiment 3 finds at least **2 more** different-word questions of 6, including **at least 1 sealed** · it loses **none** of the same-word questions that the Baseline found · tests 5, 6, 8, and 9 don't newly fail |
| ↩️ **Undo** | **Any** is true: it finds **no more** different-word questions · it loses **2 or more** same-word questions the Baseline found · two or more of tests 5, 6, 8, and 9 newly fail · test 8 newly fails |
| 🔁 **Revise** | Anything else |

**Test 13 doesn't decide anything.** I report whether code finds its passage and whether Claude's question uses it.

**Limits I accept:** 12 questions show a direction, not proof. I know test 13 fails, so I can't treat a pass as a surprise. If another AI helped, it saw my texts, and its wording may have shaped the questions, so they aren't free of AI influence. Finding a passage doesn't show that my sections get better, and one person's documents can't show that it works for others.

## Questions to settle before coding (mine)

| | My answer |
|---|---|
| Is "at least 2 of 6 more" the right bar? | ____ |
| Is losing one same-word question enough to revise? | ____ |
| Should 4 passages stay 4, even if more were useful? | ____ |
| Will I write 6 sealed questions? If not, how many? | ____ |
| Which documents will I use? They must already be in My materials | ____ |

---

# D · The run

| | |
|---|---|
| Date and time | |
| Build | |
| Sealed questions written at / entered at | ____ / ____ |
| Fingerprint of the sealed questions, made before the freeze (optional) | |
| Who or what helped me write them, and how (name any AI and model) | |
| Sealed questions: kept as suggested / edited / rewritten by me | ____ / ____ / ____ |
| Different-word finds among the questions I rewrote or wrote myself | |
| Sealed questions dropped, and why | |
| Model that answered | |
| Suggestions used / unreadable | ____ / ____ |

---

# E · Results

| | Baseline | Experiment 3 |
|---|:---:|:---:|
| Different words, made up (of 3) | | |
| Different words, sealed (of 3) | | |
| Same words, made up (of 3) | | |
| Same words, sealed (of 3) | | |
| **All different-word (of 6)** | | |
| **All same-word (of 6)** | | |
| Questions lost that the Baseline found | – | |
| Test 13: passage found / question uses it | no / no | |
| Tests 5, 6, 8, 9 passed as judged | 4 of 4 | |
| Seconds per question, middle value | | |

---

# F · Decision

**Keep, revise, or undo:** ____

**Why, using my rule:** ____

**What improved:** ____

**What got worse:** ____

**Could it be chance?** ____

**Did the sealed questions agree with the made-up ones?** ____

**What I still don't know:** ____
