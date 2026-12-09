# Process highlights: working with Claude Code

*Excerpts from my Claude Code working session (November 30 – December 1, 2026; times in Pacific time), chosen to show how decisions were made. Quotes are copied from the session transcript and shortened with "…"; nothing is paraphrased inside quotation marks. Compiled by Claude Code on December 1. **Before submitting:** I check each excerpt, delete any I don't want to share, and add my own one-line note under each.*

*The full transcript is kept privately in this folder, because it contains account details and private material. These highlights are the shareable version.*

---

## 1 · A usability finding changed the design (Nov 30, 12:55 PM)
**What happened.** During my checks before freezing the Baseline, I found the Interview screen confusing.

> **Me:** "The process of the interviews work, but the interface is somewhat confusing and doesn't make clear the differences between added to Write Directly, Added to Final Draft, Build a Draft from my Answers, etc."

**Outcome.** I chose one draft per section, with tools beside it. This is the biggest change from my proposal. **Evidence:** `app-versions/0.6` (before) and `app-versions/1.0.1 Baseline` (after).
**My note:** ____

## 2 · The logs showed I had judged two tests wrongly (Nov 30, 2:13–2:42 PM)
**What happened.** Claude Code audited my exports against the logs.

> **Claude Code:** "**Test 4:** 'I checked and Marchetti is mentioned' … Marchetti is in the **input and prompt**, but not in Claude's answer or Apply's result." … "**Test 13:** … It **couldn't have been used**. Search didn't return the passage, so it was never in Claude's prompt."
>
> **Me:** "Yes, correct them"

**Outcome.** Both changed to Fail, with my first judgments kept beside the corrections: 10 of 10 became 9 of 10. **Evidence:** `reports/Apply - Baseline Report.md`, section 3; `evidence/03 Experiment 1/complete export/`.
**My note:** ____

## 3 · I changed my rule before coding, not after (Nov 30, 3:29 PM)
**What happened.** Claude Code pointed out two weaknesses in my draft rule for Experiment 1.

> **Claude Code:** "**'Higher by any amount' is a low bar.** With few drafts, a small rise may be chance. … If you want to change either, do it before the run, with the time."
>
> **Me:** "I would like to change the rules based on the two effects observed"

**Outcome.** The rule was revised and locked before any code was written. **Evidence:** the three locked copies of Part A in `evidence/03 Experiment 1/`.
**My note:** ____

## 4 · Following my rule when the result was close (Nov 30, 4:42–4:51 PM)
**What happened.** Copied claims fell to 9 of 21; my rule needed 8. A second set, run by accident, gave a different count for test 3.

> **Me:** "By accident" … "Undo" … "To be honest, the biggest problem is still the voice"

**Outcome.** Undo by my rule. My remark about voice shaped Experiment 2, which tested voice notes on my own writing. **Evidence:** `reports/Apply - Experiment 1 Report.md`.
**My note:** ____

## 5 · Disagreeing with Claude Code's advice (Dec 1, 9:56–10:08 AM)
**What happened.** Experiment 2 said Undo. Claude Code advised against adding voice notes to the app.

> **Claude Code:** "**You don't need a feature to use the idea.** … Your time is better spent now on the surprise attack, the real section, and the memo."
>
> **Me:** "let's add the feature to the app as an option" … "This does not necessarily mean that voice notes are a bad feature; it just means more real-life testing is needed. Voice and suitability of a piece of writing is so subjective that human testing is needed."

**Outcome.** Voice notes were added as an option, off by default, and the report says it is my choice with no benefit shown. **Evidence:** `reports/Apply - Experiment 2 Report.md`; `app-versions/1.4 Optional voice notes`.
**My note:** ____

## 6 · Guarding against the AI gaming the tests (Dec 1, 10:31–11:49 AM)
**What happened.** I asked how to stop the tests being passed for the wrong reasons, which led to sealed questions that Claude Code never saw.

> **Me:** "how to safeguard against the AI gaming the tests so that they pass for this application?" … "Open a session that you can't see and help me write six sealed questions. Is that possible without compromising the integrity of the tests?"
>
> **Claude Code:** "**Don't paste them here or show them to me.** Keep them in a private sheet until I've frozen the app."
>
> **Me:** "lock it, and the questions are sealed"

**Outcome.** The Experiment 3 rules and predictions were locked at 11:50 AM before coding; the sealed questions were entered only after the freeze. **Evidence:** `evidence/05 Experiment 3/` (locked card, made-up questions, counts); `reports/Memo section - Test integrity (draft).md`.
**My note:** ____

## 7 · Accepting a negative result (Dec 1, 12:10 PM)
**What happened.** Experiment 3's different-word questions tied 2 to 2, and my own documents went from 5 found to 3.

> **Claude Code:** "**Confirm the decision.** I wrote Undo as a draft, because your rule calls for it."
>
> **Me:** "Yes, Undo"

**Outcome.** All three experiments ended in Undo, each by a rule set before coding. **Evidence:** `reports/Apply - Experiment 3 Report.md`.
**My note:** ____

## 8 · My judgment against my own written rule (Dec 1, 12:46 PM)
**What happened.** In the surprise attack, Apply flagged every overclaiming change, but Claude still added a claim. My rule said Fail for the second try.

> **Me:** "No, Partly"

**Outcome.** Both are recorded: my call (Partly) and what my written rule says (Fail), with a note on the difference. **Evidence:** `evidence/06 Break it/Surprise attack - protocol.md`; `reports/screenshots/surprise-attack-note.png`, `surprise-attack-draft.png`.
**My note:** ____

---

**Other process records:** the frozen builds in `app-versions/` (each with a note on what changed), the cards locked before coding in folders 03–05, and the earlier copies in `archive-superseded/`.
