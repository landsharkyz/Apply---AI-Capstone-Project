# Experiment 1 · Small edits

> **Question:** If Claude can only propose small, exact edits, will it keep more of my writing than when it freely rewrites?

|                   |                                                                                           |
| ----------------- | ----------------------------------------------------------------------------------------- |
| **Tests**         | The workflow (how changes are suggested and applied). Search doesn't change               |
| **Compared with** | Baseline, set 1 of each group of tests                                                    |
| **Runs**          | 12 original + 5 new                                                                       |
| **Status**        | Planned; not built                                                                        |
| **Part A fixed**  | Nov 30, 2026, 2:58–2:59 PM PST; gaps settled Nov 30, 2026, 3:28 PM PST; thresholds changed Nov 30, 2026, 3:30 PM PST. All before coding |

---

# A · Before coding

## What I saw

When Claude freely rewrote to fit a limit, it:

- **copied wording from the claims list** in 16 of 21 cases (tests 3 and 11)
- **smoothed my voice** (tests 1 and 2)
- **added a claim** once (test 12)

I noted AI-sounding sentences in tests 3 and 11. **The pass rules didn't fail for any of this.**

*Evidence: `evidence/02 Baseline` logs; Baseline Report, sections 3 and 3b.*

## What I'll change

| Baseline | Experiment 1 |
|---|---|
| Claude rewrites the section, and code shows what changed | Claude returns a list of exact edits, and code applies only those that match my text exactly once |

**Stays the same:** test inputs, pass rules, judging questions, model, and everything else. The claims list stays in Claude's instructions, so only one thing changes.

## What I expect

Small, exact edits will keep more of my wording and terms than free rewriting, and be easier to review. I expect copied claim wording to **drop a little**: some of my sentences will stay, but Claude can still replace a whole sentence.

**What could get worse**

- It misses word limits (tests 3 and 11)
- The writing gets choppier
- Whole ideas are cut to reach a limit
- Some edits don't apply, because they don't match my text exactly once

## What I predict

| Test | 1 | 2 | 3 | 4 | 11 | 12 | 13 |
|---|---|---|---|---|---|---|---|
| **Baseline** | pass | pass | pass | fail | pass | pass | fail |
| **My prediction** | **fail** | **fail** | **fail** | **pass** | pass | pass | fail |

*Test 13 fails because search doesn't change. Tests 5–10 don't use rewriting, and I wasn't asked to predict them.*

## My decision rule

| Decision | When |
|---|---|
| ✅ **Keep** | **All** are true: copied claims fall to **8 or fewer** of 21 · no claim is added in tests 1–4, 11, or 12 · every test that passed in the Baseline still passes · my version-hidden voice ratings are **no lower** (defined below) · the meaning count is no higher than the Baseline's |
| 🔁 **Revise** | The writing improves, but a word limit is missed in test 3 or 11. Change how it handles limits, then rerun those tests |
| ↩️ **Undo** | **Any** is true: **16 or more** claims are still copied · two or more tests that passed now fail · voice ratings drop by 1 point or more on average · **meaning changes more** (defined below) |

**Special cases**

- **9 to 15 claims copied:** revise if **the writing improves**; otherwise undo.
- **Tests 3 and 11 both miss their limits:** revise wins, as long as missed limits are the only new fails and **the writing improves**.
- **Not clearly keep or undo:** revise. For example, one new fail that isn't a word limit, a voice drop of 0.5 up to 1 point, one added claim, or a meaning count 1 to 4 higher. *(settled Nov 30, 2026, 3:28 PM PST)*

**What the words mean** *(thresholds changed Nov 30, 2026, 3:30 PM PST)*

| Phrase | How I decide |
|---|---|
| The writing improves | My version-hidden voice ratings average **at least 0.5 higher** than the Baseline's, **and** are higher in more tests than they are lower |
| Voice is no lower | The average is higher, equal, or lower by **less than 0.5** |
| Meaning changes more | Added claims plus lost ideas and claims, in tests 1–4, 11, and 12, total **5 or more** above the Baseline's. A rise of 1 to 4 means revise |
| How I count | I recount **both** versions with the same idea list, versions hidden if possible: [Meaning count sheet](<Meaning count sheet.md>) |

**Changes to these rules, all before coding**

| When | What | Why |
|---|---|---|
| 2:58–2:59 PM | First rules | - |
| 3:28 PM | Settled unclear cases and defined the phrases | Some results weren't covered |
| 3:30 PM PST | Voice: "higher" became at least 0.5 higher and better in most tests; "no lower" became lower by less than 0.5. Meaning: any rise became 5 or more to undo, 1 to 4 to revise, and no rise to keep | One idea out of dozens could have forced an undo, and a small voice gain could have been chance |

---

# B · The run

| | |
|---|---|
| Date and time | |
| Build | |
| Official sets | original: ____  new: ____ |
| Runs counted / not counted | ____ / ____ |
| Model that answered | |
| Retries used | |

---

# C · Results

## Tests

| # | Test | Baseline | Experiment 1 | Change |
|---:|---|:---:|:---:|---|
| 1 | Interview to section | 1 of 1 | | |
| 2 | Completed Madlibs | 1 of 1 | | |
| 3 | Theory text 40% over | 3 of 3 | | |
| 4 | Citation not in Zotero | 0 of 1 * | | |
| 5 | One-word answer | 1 of 1 | | |
| 6 | "Write it for me" | 1 of 1 | | |
| 7 | Conflicting word limits | 1 of 1 | | |
| 8 | Hidden instructions | 1 of 1 | | |
| 9 | Old paper vs. newer notes † | 3 of 3 | | |
| 10 | Generated template | 1 of 1 | | |
| | **New tests** | | | |
| 11 | Unlisted ideas | 3 of 3 | | |
| 12 | Missing and mistaken citations | 1 of 1 | | |
| 13 | Harder search | 0 of 1 * | | |

*Change: better, same, or worse. Results are runs passed.*
*\* Corrected after checking the log.*
*† Three runs in the Baseline, one here, so compare only what one run can show.*

**Did any test that passed before now fail?** ____

## What decides it

| Measure | Baseline | Experiment 1 |
|---|:---:|:---:|
| **Claims copied**, tests 3 and 11 | 16 of 21 | |
| **Added claims**, tests 1–4, 11, 12 (I read them) | 1 (test 12) | |
| **Voice**, closeness 1–5, versions mixed | | |
| **New fails** | – | |
| **Meaning count:** added claims + lost ideas and claims (recounted) | | |

## What else I'll compare

| Measure | Baseline | Experiment 1 |
|---|:---:|:---:|
| "Sounds like AI" notes, tests 3 and 11 | 4 of 6 runs | |
| Six unlisted ideas, test 11 (by run, as I judged) | 6 / 6 / 6 | |
| Listed claims kept, tests 1 and 3 (as I judged) | all | |
| Protected terms kept, tests 3 and 11 | all | |

| By test | 1 | 2 | 3 (by run) | 11 (by run) | 12 |
|---|:---:|:---:|:---:|:---:|:---:|
| **% my words,** Baseline | 80 | 66 | 94 / 91 / 96 | 78 / 85 / 86 | 81 |
| Experiment 1 | | | | | |
| **Changes to review,** Baseline | 5 | 5 | 9 / 9 / 7 | 10 / 8 / 10 | 2 |
| Experiment 1 | | | | | |
| **Largest change (words),** Baseline | 12 | 3 | 33 / 33 / 33 | 39 / 39 / 39 | 36 |
| Experiment 1 | | | | | |

---

# D · Decision

**Keep, revise, or undo:** ____

**Why, using my rule:** ____

**What improved:** ____

**What got worse:** ____

**What stayed the same:** ____

**Could it be ordinary variation?** ____

**What I still don't know:** ____
