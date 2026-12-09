# Experiment 2 · Rewriting With vs. Without Voice Notes

> **Question:** Does telling Claude how the applicant writes make its rewriting sound more like them? *In this test, the applicant is me.*

| | |
|---|---|
| **Tests** | The workflow (what Claude is told before it rewrites). Search doesn't change |
| **Compared with** | The Baseline, on the same paragraphs |
| **Test material** | Three paragraphs I wrote without AI, kept private, plus code-scored checks on made-up tests |
| **My time** | About 45 minutes |
| **Status** | Run, judged, and decided Dec 1, 2026 (build 1.3.1): **Undo** |
| **Rules chosen** | Nov 30, 2026, 6:27 PM PST, before coding, from options written by Claude Code |


---

# A · Before coding

## Why this one

- Apply is meant for any applicant, so a fix for voice has to come from the person writing, not from me or from Claude.
- The Baseline sounded more natural to me than small changes (Experiment 1), so I keep full rewriting.
- In 4 of 6 Baseline drafts (tests 3 and 11) I noted a sentence that sounded like AI. Two came from the checklist. The other two used a pattern: a colon after a term.
- Claude is told to "match the voice" and gets up to two short samples. It isn't told what my voice does or avoids, and I'd rather not describe it from scratch.
- The test writing was written by Claude Code and sounded like AI to me, so voice hasn't been tested yet.

## What I'll change

| Baseline | Experiment 2 |
|---|---|
| Full rewrite; instructions and up to two writing samples | The same, **plus 5 to 8 voice notes: Apply suggests them from the person's own writing, and they edit and approve them** |

**Stays the same:** the model, the writing samples, the limit, protected terms, the retry, and my approval of every change.

**The claims list is left out of both versions for my own paragraphs,** so that pasted checklist wording can't affect the result. The made-up tests keep theirs.

## It has to work for anyone

The feature is the **process**, not my notes:

- **Apply suggests, they edit.** Apply reads the person's own writing samples and suggests notes about patterns it can point to. Each suggestion must quote exact words from a sample, and code drops any quote that isn't there.
- **They decide.** They can keep, change, delete, or add notes. Only notes they approve are used.
- **Apply records** which notes were kept as suggested, edited, or written by the person, so I can see how much is Claude's description and how much is theirs.
- **Nothing about my voice is built into the app.** My notes are private data in my account, like my materials.
- **Each person's notes are stored in their own private space** and sent to Claude only with their own text.
- **With no notes, Apply works exactly as the Baseline does.** Code will check that the instructions are identical.
- **Code will also check** that one set of notes never appears in another set's request, and that notes can't imitate Apply's internal markers. Text in the samples is information, not instructions.

This experiment can show whether the process helped **me**. It can't show that it works for other people. That needs at least two or three other writers, with their permission.

## What I expect

The rewriting will sound more like me: more sentences I'd write, and at least two of three pairs.

**What could get worse**: exaggerated style, missed limits, lost ideas, sentences that copy the notes; notes that are generic, so they fit anyone; and notes that reflect Claude's idea of good writing.

**A risk in this design.** Claude describes the voice and then uses the description, so a mistake in the notes affects every draft. My edits are the safeguard. If I approve generic notes, the experiment can't help much.

## My predictions

|                                              | I predict   |
| -------------------------------------------- | ----------- |
| Pairs where I pick Experiment 2 (of 3)       | at least 2  |
| Sentences I'd write, Baseline / Experiment 2 | 50 % / 75 % |
| Sentences I'd write, my original             | 100 %       |
| Made-up tests that newly fail                | 2           |

---

# B · How it runs

1. **Before seeing any draft:** I choose three paragraphs, about 120–200 words each, and set each limit to 75% of the paragraph. Apply suggests voice notes from my samples, and I edit and approve them. I save the notes with the time and don't change them.
2. **Writing samples:** I mark two or three *other* pieces of mine as samples, at least about 500 words in all. No test paragraph, and no text close to it, can be a sample.
3. **Both versions** rewrite each paragraph once.
4. **Pick:** for each paragraph, two drafts appear as X and Y, in random order, with the versions hidden. I choose the one that sounds more like me, or *can't tell*.
5. **Mark:** each draft and my **unchanged original** appear separately, in random order. For each sentence I mark *I'd write this* or *I wouldn't*. Afterward, for each draft, I answer: *Does it change what I meant?* (asked last, so it can't reveal the originals)
6. **Code checks** the limit, protected terms, and citations.
7. **Regression:** made-up tests 2, 3, 11, and 12, once each, with the notes added. Code scores only; no judging.
8. Versions are revealed only after everything is marked.

**Drafts that miss the limit** are kept and counted. **If Claude asks instead of drafting,** that's recorded and the pair is not scored.

---

# C · My decision rule

**First, is the measure working?** My original counts as a control.

| Control result | What I do |
|---|---|
| I mark at least **80%** of my original's sentences "I'd write this" | The marks can be used |
| Less than that | The result is **inconclusive**, and I keep the Baseline |

**Then:**

| Decision | When |
|---|---|
| ✅ **Keep** | **All** are true: I pick Experiment 2 in at least **2 of 3** pairs · I'd write at least **20 percentage points** more of its sentences than the Baseline's · no draft changes what I meant that the Baseline's didn't · no made-up test newly fails its limit or protected terms · copied claims don't rise |
| ↩️ **Undo** | **Any** is true: I pick the Baseline in at least 2 of 3 pairs · I'd write at least 20 points fewer of Experiment 2's sentences · two or more drafts change what I meant and the Baseline's don't · a made-up test newly fails its limit or protected terms |
| 🔁 **Revise** | Anything else, if the control worked |

**Ties:** *can't tell* counts for neither version. With no clear pick in at least two pairs, the pairs can't support Keep.

**Limits I accept:** one writer, so the result is about me and not about other users; three paragraphs show a direction, not proof. I'll recognize my own writing, and may recognize Claude's. One draft per version can't show how much results vary.

---

# D · The run

| | |
|---|---|
| Date and time | Dec 1, 2026, 9:25–9:37 AM PST: locked 9:25, drafts 9:27–9:31, results saved 9:37 |
| Build | 1.3.1 Experiment 2 (same AI instructions and checks as 1.3; adds Start over) |
| Setup restarted? | Yes. Earlier try 1: setup locked Nov 30, 6:54 PM; notes not approved; 0 of 6 drafts made; nothing judged; started over Nov 30, 6:57 PM |
| Why, and what I had already seen | My first test paragraphs came from a single application. The three I used came from three separate applications. Two of the three were replaced; my two writing samples stayed the same. I had seen no drafts |
| Voice notes approved at | Dec 1, 9:27:43 AM. *Suggest notes* was pressed twice (9:25 and 9:27 AM); the second set of eight replaced the first |
| Notes: kept as suggested / edited / written by me / deleted | 8 / 0 / 0 / 0 |
| Suggestions dropped by code (quote not found) | 0 |
| Paragraph lengths and limits (words) | 161 → 121 · 194 → 146 · 146 → 110 |
| Writing samples (names only) | Two; names left out for privacy |
| Model that answered | claude-opus-5-5, for all six drafts |
| Drafts counted / not counted | 6 / 0 |
| Retries used | Baseline 0, Experiment 2 2 (paragraphs 2 and 3) |

---

# E · Results

## My own paragraphs

| | Baseline | Experiment 2 | My original |
|---|:---:|:---:|:---:|
| Picked as more like me (of 3 pairs) | 2 | 1 | – |
| Can't tell | 0 | | – |
| Sentences I'd write | 17 of 20 | 16 of 21 | 22 of 25 |
| % I'd write | 85% | 76% | 88% |
| Changes what I meant (drafts) | 0 of 3 | 0 of 3 | – |
| Limit met (of 3) | 3 | 3 | – |
| Protected terms kept (of 3) | none were set | none were set | – |

## Made-up tests (code only)

| Test | Baseline | Experiment 2 |
|---|:---:|:---:|
| 2 · limit and Madlibs answers | pass | pass |
| 3 · limit and terms | pass | pass |
| 11 · limit and terms | pass | pass |
| 12 · citations | pass | pass |
| Copied claims, tests 3 and 11 (one run each) | 5 of 7 | 2 of 7 |

*Baseline numbers here are its first run of tests 3 and 11, so each version has one run.*

---

# F · Decision

**Keep, revise, or undo:** **Undo.** Afterward, as a separate choice, I added voice notes as an option that is off by default (build 1.4).

**Why, using my rule:** I picked the Baseline in 2 of 3 pairs, which is an Undo condition. The control worked, so the marks can be used.

**What improved:** I preferred voice notes for paragraph 1, and would write one more of its sentences. The made-up tests didn't newly fail.

**What got worse:** I preferred the Baseline for paragraphs 2 and 3, and would write 9 percentage points fewer of the sentences. Claude split paragraph 3's ending into two short sentences, and I wouldn't write either. Two voice-note drafts needed a retry; no Baseline draft did. The middle draft time was 49 seconds instead of 21.

**Could it be chance?** Yes. If both versions were equally good, I'd pick the Baseline in at least 2 of 3 pairs half the time.

**Did the measure work? (control)** Yes: I'd write 22 of 25 of my own sentences (88%; 80% needed). One problem: Apply's marking screen split a citation after "et al." in paragraph 1, in all three texts. Counted as one sentence, the Baseline is 89–95%, voice notes 80–85%, and my original 92–96%. The decision doesn't change, and the numbers above stay as marked.

**What I still don't know:** whether notes I wrote or edited would help; whether other writers would find the same; whether the splits come from the notes, the retry, or chance; and whether voice notes matter more in less dry writing. Voice is subjective, so this needs testing by people, in real use.

**Full evaluations:** `reports/Apply - Experiment 2 Report.md`
