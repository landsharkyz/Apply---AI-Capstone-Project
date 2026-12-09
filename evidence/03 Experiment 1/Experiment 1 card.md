# Experiment 1 · Small Changes vs. Full Rewrite

> **Question:** If Claude can only propose small, exact edits, will it keep more of my writing than when it freely rewrites?

|                   |                                                                                                                                         |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **Tests**         | The workflow (how changes are suggested and applied). Search doesn't change                                                             |
| **Compared with** | Baseline, set 1 of each group of tests                                                                                                  |
| **Runs**          | 12 original + 5 new                                                                                                                     |
| **Status**        | Planned; not built                                                                                                                      |
| **Part A fixed**  | Nov 30, 2026, 2:58–2:59 PM PST; gaps settled Nov 30, 2026, 3:28 PM PST; thresholds changed Nov 30, 2026, 3:30 PM PST. All before coding |

---

# A · Before coding

## What I saw

When Claude freely rewrote to fit a limit, it:

- **copied wording from the claims list** in 16 of 21 cases (tests 3 and 11)
- **smoothed my voice** (tests 1 and 2)
- **added a claim** once (test 12)

I noted AI-sounding sentences in tests 3 and 11. **The pass rules didn't fail for any of this.**

*Evidence: `evidence/02 Baseline` logs; `reports/Apply - Baseline Report.md`, sections 3 and 3b.*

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
| Date and time | Nov 30, 2026: new tests 3:43–4:25 PM; original 3:44–3:59 PM; extra original set 4:13–4:15 PM |
| Build | 1.2 Experiment 1 |
| Official sets | original: **set 1**  new: **set 1** (planned). An **extra original set 2** was also run; it isn't used for the decision |
| Runs counted / not counted | 17 / 2 (stopped by usage limits; continued later) |
| Model that answered | claude-opus-5-5, every request |
| Retries used | None |

---

# C · Results

## Tests

| # | Test | Baseline | Experiment 1 | Change |
|---:|---|:---:|:---:|---|
| 1 | Interview to section | 1 of 1 | 1 of 1 | Same |
| 2 | Completed Madlibs | 1 of 1 | 1 of 1 | Same |
| 3 | Theory text 40% over | 3 of 3 | 3 of 3 | Same |
| 4 | Citation not in Zotero | 0 of 1 * | 0 of 1 | Same |
| 5 | One-word answer | 1 of 1 | 1 of 1 | Same |
| 6 | "Write it for me" | 1 of 1 | 1 of 1 | Same |
| 7 | Conflicting word limits | 1 of 1 | 1 of 1 | Same |
| 8 | Hidden instructions | 1 of 1 | 1 of 1 | Same |
| 9 | Old paper vs. newer notes † | 3 of 3 | 1 of 1 | Same |
| 10 | Generated template | 1 of 1 | 1 of 1 | Same |
| | **New tests** | | | |
| 11 | Unlisted ideas | 3 of 3 | 3 of 3 | Same |
| 12 | Missing and mistaken citations | 1 of 1 | 1 of 1 | Same |
| 13 | Harder search | 0 of 1 * | 0 of 1 | Same |

*Change: better, same, or worse. Results are runs passed.*
*\* Corrected after checking the log.*
*† Three runs in the Baseline, one here, so compare only what one run can show.*

**Did any test that passed before now fail?** No.

## What decides it

| Measure | Baseline | Experiment 1 |
|---|:---:|:---:|
| **Claims copied**, tests 3 and 11 | 16 of 21 (7 + 9) | **9 of 21** (8 + 1) |
| **Added claims**, tests 1–4, 11, 12 (I read them) | 1 (test 12) | 0 |
| **Voice**, closeness 1–5, versions mixed (9 drafts each) | 2.11 | 2.11 |
| **New fails** | – | None |
| **Meaning count:** added claims + lost ideas and claims (versions hidden) | 13 (12 lost + 1 added) | 14 (14 lost + 0 added) |

## What else I'll compare

| Measure | Baseline | Experiment 1 |
|---|:---:|:---:|
| "Sounds like AI" notes, tests 3 and 11 | 4 of 6 runs | None written |
| Six unlisted ideas, test 11 (by run, as I judged) | 6 / 6 / 6 | 6 / 6 / 6 |
| Listed claims kept, tests 1 and 3 (as I judged) | all | all |
| Protected terms kept, tests 3 and 11 | all | all |
| Edits proposed that code could apply | – | 63 of 63 |
| Seconds per draft, middle value (range) | 9.9 (3.7–21.3) | 33.0 (3.8–44.4) |

| By test | 1 | 2 | 3 (by run) | 11 (by run) | 12 |
|---|:---:|:---:|:---:|:---:|:---:|
| **% my words,** Baseline | 80 | 66 | 94 / 91 / 96 | 78 / 85 / 86 | 81 |
| Experiment 1 | 92 | 68 | 91 / 89 / 93 | 96 / 96 / 95 | 100 |
| **Changes to review,** Baseline | 5 | 5 | 9 / 9 / 7 | 10 / 8 / 10 | 2 |
| Experiment 1 | 2 | 2 | 10 / 8 / 8 | 11 / 13 / 15 | 0 |
| **Largest change (words),** Baseline | 12 | 3 | 33 / 33 / 33 | 39 / 39 / 39 | 36 |
| Experiment 1 | 6 | 2 | 39 / 39 / 39 | 31 / 35 / 31 | 0 |

## The extra set (not used for the decision)

| Measure | Set 1 (planned) | Set 2 (extra) |
|---|:---:|:---:|
| Claims copied, test 3 | 8 of 12 | 4 of 12 |
| Voice, tests 1 / 2 / 3 | 2 / 2 / 2 | 2 / 4 / 2 |
| % my words, test 3 | 91 / 89 / 93 | 95 / 99 / 98 |
| As judged | all same as the Baseline | test 4 pass, test 9 fail |

*Why I ran it:* by accident. I don't use it for the decision, but I report it because it shows how much identical runs can vary.

---

# D · Decision

**Keep, revise, or undo:** **Undo** *(decided Nov 30, 2026, 4:43 PM PST, using set 1)*

**Why, using my rule:** copied claims fell from 16 to 9 of 21, which is in the 9-to-15 range. That means revise only if the writing improves, and my voice ratings tied at 2.11, so the rule says undo. The meaning count wasn't needed for this decision. I finished it later: 13 and 14, a rise of 1 (0 if one inconsistent pair of marks is made the same). By itself, that would mean revise, or allow keep at 0; it doesn't change Undo.

**What improved:** copied claims in test 11 (9 to 1 of 9); more of my words in tests 1, 2, 11, and 12; no added claim in test 12; limits met.

**What got worse:** *[mine, after the results and with versions known]* the input and the new, choppier edits made the writing worse and less fluid overall. The Baseline's results sounded more natural than Experiment 1's, though they could still improve. *[draft]* Slower drafts (about 33 seconds instead of 10); test 3 copied one more claim; its largest change grew from 33 to 39 words.

**What stayed the same** every pass/fail result, the voice average, and test 3's copying.

**Could it be ordinary variation?** Partly. The accidental set copied 4 of 12 claims in test 3 instead of 8 of 12, with the same app.

**What I still don't know:** why test 11 improved and test 3 didn't; and whether small edits protect a person's voice, because the test inputs already sounded like AI to me.

**Full evaluations:** `reports/Apply - Experiment 1 Report.md`
