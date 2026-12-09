# Finishing - memo, explanations, real-use card, GitHub

*Exported from Claude Code. Your messages and Claude's visible replies only; tool output and hidden reasoning are left out. Email addresses, keys, long strings and home-folder paths are replaced automatically.*

## You · 2026-12-09 20:10 UTC

Let's keep working on Apply

**Claude** · 2026-12-09 20:10 UTC

*(Read)*

**Claude** · 2026-12-09 20:10 UTC

*(update_plan)*

**Claude** · 2026-12-09 20:10 UTC

*(Bash: List project folder and files changed since Dec 1)*

**Claude** · 2026-12-09 20:10 UTC

*(Bash: Check most recent changes and plan status)*

**Claude** · 2026-12-09 20:11 UTC

*(Bash: Read plan schedule and memo outline status)*

**Claude** · 2026-12-09 20:11 UTC

*(wrap_up)*

**Claude** · 2026-12-09 20:11 UTC

I'm caught up on Apply. Nothing in the project folder has changed since Dec 2, so it's still where we left it: build 1.10.2 is live, with wider search on by default.

Your plan has today, Dec 9, as the deadline or presentation day. Here's what the plan says is still open:

- **Engineering Memo:** [Engineering Memo (draft).md](reports/Engineering%20Memo%20(draft).md) is about 6,800 words and has all six sections. The parts I added are still marked **(added)** for you to accept or cut. It's much longer than the plan's target, so it probably needs trimming.
- **One real section:** not done. The plan lists this under "Never cut".
- **Real PDF upload probe:** not done.
- **Surprise attack:** your own reason and a few blanks in the protocol are still empty.
- **Plan blanks:** your hours used, and what the instructor said about Dec 9 and the live demo.
- **Live session practice:** not done. The [One-on-one cheat sheet](reports/One-on-one%20cheat%20sheet.md) is ready to rehearse from.

If you only have an hour or two before class, I'd start with the memo and the live demo prep. The real section could be a short one, which the plan already allows.

## You · 2026-12-09 20:11 UTC

Finish the memo

**Claude** · 2026-12-09 20:11 UTC

*(Read)*

**Claude** · 2026-12-09 20:11 UTC

*(update_plan)*

**Claude** · 2026-12-09 20:11 UTC

*(Bash: Find capstone guidelines and screenshot files)*

**Claude** · 2026-12-09 20:11 UTC

*(Bash: List guidelines and screenshots)*

**Claude** · 2026-12-09 20:11 UTC

*(Read)*

**Claude** · 2026-12-09 20:12 UTC

*(Bash: Read test integrity draft and check a few report facts)*

**Claude** · 2026-12-09 20:12 UTC

I've read the memo against the course guidelines. All six required sections are there, so what's left is cleanup, a few decisions only you can make, and the PDF. Two choices shape how I edit:

**Claude** · 2026-12-09 20:12 UTC

*(AskUserQuestion)*

**Claude** · 2026-12-09 20:12 UTC

*(Bash: Back up the memo draft before editing)*

**Claude** · 2026-12-09 20:12 UTC

*(update_plan)*

**Claude** · 2026-12-09 20:12 UTC

Backup saved in `archive-superseded`. Now writing the trimmed version.

**Claude** · 2026-12-09 20:14 UTC

*(Write)*

**Claude** · 2026-12-09 20:14 UTC

*(Bash: Count words and verify the test 4 failure reason)*

**Claude** · 2026-12-09 20:14 UTC

*(update_plan)*

**Claude** · 2026-12-09 20:14 UTC

*(Edit)*

**Claude** · 2026-12-09 20:14 UTC

*(Bash: Count words without diagram; check PDF tools)*

**Claude** · 2026-12-09 20:14 UTC

*(wrap_up)*

**Claude** · 2026-12-09 20:14 UTC

I've rewritten [Engineering Memo (draft).md](reports/Engineering%20Memo%20(draft).md). All six sections the guidelines ask for are there, and the `(added)` markers are gone. The previous version is saved as `archive-superseded/Engineering Memo (draft) - before Dec 9 trim.md`.

**Length:** it went from 6,830 to about 5,300 words. I didn't reach 4,000 because most of what's left is the 13-test table, the experiment tables and the traces, which are the evidence the grading weighs most. The prose itself is close to 4,000.

**What changed:**
- **Title line** added at the top, with a blank for your name.
- **Contradictions about search fixed.** Several lines still said search misses other wording, but wider search passed test 13 afterward. Section 1, Trace B, and "What works / What doesn't" now agree.
- **Wider search and the 1.10 checks** are now short summaries with their tables, pointing to the evidence folders for detail.
- **Test integrity** is now one paragraph in section 3, with a pointer to your longer draft.
- **Test 4 corrected:** it now says the missing citation "wasn't explicitly flagged; nothing invented". That matches your Baseline Report; the old wording just said it "still fails".
- **Cost estimate:** the "replace with my real-section count" note now says plainly that no real section has been written with Apply yet.
- **Notes removed from the submitted text:** the reminder to crop your profile picture and the warning about the transcript zip.
- **Your own words are unchanged.** That covers the reflections, "What I learned", the Drafts-from-materials paragraph and the DVF scores. I only fixed one typo ("weather" → "whether").

**Please check one change I made:** in section 5, the guidelines require one improvement you'd prioritize next. The old answer was an added-claim warning, but 1.10 already built that. I changed it to "keep the claims list away from the writer", because it's what the evidence points to. If you'd pick something else, replace it.

**Still yours to fill before you export:**
1. Your name in the title line.
2. **Screenshot of the live app**: one of 1.10.2 with made-up material, showing Write and the Think side.
3. **My reading** of the wider search check (end of section 3).
4. **My reason** for calling the surprise attack "Partly" (section 5).
5. **The single most important next improvement** (section 6). My evidence notes are there for you to replace.

**Before you submit:**
- Crop your profile picture out of `experiment-2-results.png`.
- Don't attach the transcript zip in `evidence/08`. It contains your email and something that looks like an API key.

**PDF:** pandoc isn't installed here, so export from Obsidian (Export to PDF). That keeps the `![[…]]` screenshots and the Mermaid diagram rendered.

## You · 2026-12-09 20:15 UTC

No, it's fine

**Claude** · 2026-12-09 20:15 UTC

*(Edit)*

**Claude** · 2026-12-09 20:15 UTC

Okay, the memo stays at about 5,300 words. To finish it, fill in the five blanks, check the next-improvement line in section 5, crop the profile picture out of `experiment-2-results.png`, and export the PDF from Obsidian. I've saved the memo's current state to memory for next time.

## You · 2026-12-09 20:15 UTC

the explanation of the baseline and experiments and tests and changes in the app itself are not super clear

**Claude** · 2026-12-09 20:15 UTC

*(Bash: Locate the Tests screen text in the app)*

**Claude** · 2026-12-09 20:15 UTC

*(update_plan)*

**Claude** · 2026-12-09 20:16 UTC

*(Bash: Read the Tests screen code and text)*

**Claude** · 2026-12-09 20:16 UTC

*(get_artifact)*

**Claude** · 2026-12-09 20:16 UTC

*(Bash: List screen headings and intro text)*

**Claude** · 2026-12-09 20:16 UTC

*(update_plan)*

**Claude** · 2026-12-09 20:16 UTC

*(AskUserQuestion)*

**Claude** · 2026-12-09 20:16 UTC

*(Bash: Read the start of each experiment page and CSS classes)*

**Claude** · 2026-12-09 20:17 UTC

*(Bash: Check how the build label is used)*

**Claude** · 2026-12-09 20:17 UTC

*(Bash: Check build-dependent repeat logic)*

**Claude** · 2026-12-09 20:17 UTC

*(update_plan)*

**Claude** · 2026-12-09 20:17 UTC

*(Bash: Add the Start here story and per-page records to the Tests screen)*

**Claude** · 2026-12-09 20:18 UTC

*(Bash: Run code checks and confirm the engine is unchanged)*

**Claude** · 2026-12-09 20:18 UTC

*(list_artifacts)*

**Claude** · 2026-12-09 20:18 UTC

*(ToolSearch)*

**Claude** · 2026-12-09 20:18 UTC

*(list_files)*

**Claude** · 2026-12-09 20:18 UTC

*(publish_files)*

**Claude** · 2026-12-09 20:18 UTC

*(navigate)*

**Claude** · 2026-12-09 20:18 UTC

*(browser_batch)*

**Claude** · 2026-12-09 20:18 UTC

The test copy is on 1.10.3. Opening its Tests screen now.

**Claude** · 2026-12-09 20:18 UTC

*(find)*

**Claude** · 2026-12-09 20:18 UTC

*(browser_batch)*

**Claude** · 2026-12-09 20:18 UTC

*(browser_batch)*

**Claude** · 2026-12-09 20:18 UTC

Layout works. One small fix: the Baseline and Experiment 1 names only become links once a set exists, so in the story table I'll make every name a link.

**Claude** · 2026-12-09 20:18 UTC

*(Bash: Make every experiment name in the story table a link)*

**Claude** · 2026-12-09 20:18 UTC

*(publish_files)*

**Claude** · 2026-12-09 20:19 UTC

*(browser_batch)*

**Claude** · 2026-12-09 20:19 UTC

The links show now. Let me check the Baseline page's new box.

**Claude** · 2026-12-09 20:19 UTC

*(browser_batch)*

**Claude** · 2026-12-09 20:19 UTC

The preview looks right. Now I'll publish 1.10.3 to your live Apply and save a frozen copy.

**Claude** · 2026-12-09 20:19 UTC

*(list_files)*

**Claude** · 2026-12-09 20:19 UTC

*(update_plan)*

**Claude** · 2026-12-09 20:19 UTC

*(publish_files)*

**Claude** · 2026-12-09 20:19 UTC

*(Bash: Save a frozen read-only copy of build 1.10.3)*

**Claude** · 2026-12-09 20:19 UTC

*(Bash: Update the memo's build number to 1.10.3)*

**Claude** · 2026-12-09 20:19 UTC

*(Edit)*

**Claude** · 2026-12-09 20:19 UTC

*(wrap_up)*

**Claude** · 2026-12-09 20:19 UTC

Build 1.10.3 is live, and the Tests screen now explains the work in plain language.

**Overview tab, new "Start here" section at the top:**
- **The story in short:** you tested a starting version (the Baseline), then tried three changes, each with a rule set before coding. All three were undone, and one later change, wider search, passed the same rule as Experiment 3 and is now on.
- **What Apply uses now**, in one line.
- **A table** with one row each for the Baseline, Experiments 1–3 and wider search: the question, what changed, the result, and the decision. Each name opens that experiment's page.
- **Two folding lists:** what changed in the app, build by build, and short explanations of terms like "official set", "code only", "safety check", "sealed questions" and "Undo".

The old "which tests belong to which experiment" tables are still there, below the new section.

**Each experiment page** (Baseline, Experiments 1–3, wider search) now opens with a box giving its question, change, how it was tested, its rule, result and decision. The places that said "the rule on your card" now say "the rule at the top of this page".

**Checks:** this changes screens only, in `app.js`. The engine and tests are byte-identical to 1.10.2, so your saved runs and the replays aren't affected. All 72 code checks and the 14 extra checks pass. I checked how it looks on your test copy, which holds only made-up data. I didn't open your live Tests screen, so I didn't open your private paragraphs or sealed questions.

**Saved:** a frozen copy is in `app-versions/1.10.3 Clearer explanations`, and the memo now says 1.10.3.

The numbers in the new boxes are written into the page as a record of the Dec 1 official results, so later repeats won't change them. The tables underneath still show the live results.

## You · 2026-12-09 20:26 UTC

for experiment 2, what exactly is meant by small edits or small changes? what is the exact rule or prompt?

**Claude** · 2026-12-09 20:26 UTC

*(Bash: Find the Experiment 1 prompt and rules in the engine)*

**Claude** · 2026-12-09 20:26 UTC

*(Bash: Read the full Experiment 1 prompt and how edits are applied)*

**Claude** · 2026-12-09 20:26 UTC

"Small edits" is **Experiment 1**, not Experiment 2. Experiment 2 is voice notes; I've covered it at the end. Here's exactly what Experiment 1 changed, from `app/core.js`.

## Experiment 1: the prompt

Experiment 1's prompt (`editPrompt`, [core.js:621](app/core.js:621)) is a copy of the Baseline's (`rewritePrompt`, [core.js:603](app/core.js:603)), with one sentence swapped and a different reply format.

**Baseline:**
> Rewrite the applicant's text so it reads as one clear section that follows the rules.

**Experiment 1:**
> Edit the applicant's text so it reads as one clear section that follows the rules. Return a list of small, exact edits. Each edit replaces one piece of the text, copied exactly, with new wording (or with nothing, to cut it). Everything you don't edit stays as it is. Use as few and as short edits as you can. Each piece must appear exactly once in the text, and edits must not overlap.

**Reply format.** The Baseline asks for the whole section back:

```
{"type": "draft", "text": "the section"}
```

Experiment 1 asks for a list of edits instead:

```
{"type": "edits", "edits": [{"find": "exact piece of the text", "replace": "new wording, or empty to cut", "reason": "a few words"}]}
```

Everything else in the two prompts is word for word the same: match the writing samples' voice, add no facts, keep listed terms and claims, treat tagged text as material, ask instead of writing from nothing, and ask what to cut if the limit can't be met. The section rules, writing samples, retry message and model are the same too.

## What code enforces

Code applies the edits itself (`applyEdits`, [core.js:640](app/core.js:640)). It turns an edit away if:
- its `find` text isn't in your text,
- it appears more than once,
- it overlaps another edit,
- it changes nothing, or
- it's incomplete.

Everything not edited stays exactly as you wrote it. Edits that were turned away are listed in the retry message, and the usual checks and one retry run as in the Baseline.

## What "small" really means

"Small" is only an instruction to Claude: "Use as few and as short edits as you can." **No code limits how big an edit can be.** One edit could replace a whole paragraph, as long as that paragraph appears exactly once in your text.

So the experiment really tested "exact find-and-replace edits instead of a free rewrite", not a guaranteed size limit. That matters for your Trace A argument. You concluded that copying in test 3 didn't fall (7 and 8 of 12) because the claims list sits in the prompt, not because Claude was free to rewrite. That still holds, but only because Claude was *told* to edit lightly. You could check this in the logs: each run's "edits" step records every edit Claude proposed, so you can see how long they actually were.

## Wording that overstates it

One line on the Tests screen overstates this. The short description in the "Tests in each experiment" table says "Claude may return only small, exact changes." Code makes the changes exact, but it doesn't make them small. The new "Start here" table is accurate ("Claude returns exact edits; code applies only edits that match my text"). The memo's Experiment 1 row is also fine.

## Experiment 2, for comparison

Experiment 2 uses the Baseline's free-rewrite prompt and adds one block. Your approved notes go in the list at the end:

> How this applicant writes (notes they approved). Follow them where they fit. Do not exaggerate them or copy their wording:

Nothing else changes.

If you want, I can correct that one Tests-screen sentence to "Claude returns exact find-and-replace edits; it is asked, but not forced, to keep them small." It's a screen-only change, like 1.10.3.

## You · 2026-12-09 20:27 UTC

yes, fix that sentence. also make it more clear in the report what is meant by small edits and what changed from the baseline

**Claude** · 2026-12-09 20:27 UTC

*(Bash: Find how the Experiment 1 Report describes the change)*

**Claude** · 2026-12-09 20:27 UTC

*(update_plan)*

**Claude** · 2026-12-09 20:27 UTC

*(Bash: Read the Experiment 1 Report's "What I tried" section)*

**Claude** · 2026-12-09 20:28 UTC

*(Bash: Correct the Experiment 1 description on the Tests screen)*

**Claude** · 2026-12-09 20:28 UTC

*(publish_files)*

**Claude** · 2026-12-09 20:28 UTC

*(Bash: Save a frozen copy of build 1.10.4)*

**Claude** · 2026-12-09 20:28 UTC

*(update_plan)*

**Claude** · 2026-12-09 20:28 UTC

Live build is now 1.10.4. Next, the Experiment 1 Report.

**Claude** · 2026-12-09 20:28 UTC

*(Bash: Back up and clarify the Experiment 1 Report's change section)*

**Claude** · 2026-12-09 20:28 UTC

*(update_plan)*

**Claude** · 2026-12-09 20:28 UTC

*(Bash: Find the memo lines to update)*

**Claude** · 2026-12-09 20:28 UTC

*(Bash: Clarify Experiment 1 in the memo and update the build number)*

**Claude** · 2026-12-09 20:28 UTC

*(wrap_up)*

**Claude** · 2026-12-09 20:28 UTC

I fixed the sentence in the app and made Experiment 1 clearer in both the report and the memo.

**App (build 1.10.4, live):** the Experiment 1 description now reads: "Claude returns exact find-and-replace edits instead of a rewritten section; it is asked, but not forced, to keep them small. Code applies only edits that match the text exactly once." The "Start here" table uses the same wording. This changes screens only; all 72 code checks and the 14 extra checks still pass. A frozen copy is in `app-versions/1.10.4 Experiment 1 wording`. I didn't reopen the screen in the browser after this change.

**Experiment 1 Report, section 1:** I rewrote "The one change" as a side-by-side table of the Baseline and Experiment 1:
- the exact instruction each one gives Claude,
- what Claude sends back,
- who changes the text (Claude in the Baseline, Apply's code in Experiment 1),
- which edits code turns away.

A new paragraph, **"Small" is asked for, not enforced**, says that code keeps unedited text exactly yours but doesn't limit how long an edit can be. It points to test 3's largest edit growing from 33 to 39 words. The section then lists everything that stayed the same, word for word. The "My idea" line in the Summary now says what small changes means. The old version is in `archive-superseded`.

**Memo:** the Experiment 1 "Change" row was wrong. It said code applies "exact matches to the claims", but edits are matched against your text. I corrected it. Under the comparison table there's a new "What small edits means" bullet quoting the prompt change, and the build number now says 1.10.4.

## You · 2026-12-09 20:33 UTC

do the same for experiments 2 and 3

**Claude** · 2026-12-09 20:33 UTC

*(Bash: Find Experiment 2 and 3 code in the engine)*

**Claude** · 2026-12-09 20:33 UTC

*(update_plan)*

**Claude** · 2026-12-09 20:33 UTC

*(Bash: Read the Experiment 3 search and Experiment 2 notes code)*

**Claude** · 2026-12-09 20:33 UTC

*(Bash: Check search filtering and the reports' change sections)*

**Claude** · 2026-12-09 20:33 UTC

*(Bash: Read the two reports' "What I tested" sections)*

**Claude** · 2026-12-09 20:33 UTC

*(update_plan)*

**Claude** · 2026-12-09 20:33 UTC

*(Bash: Correct the Experiment 2 and 3 descriptions on the Tests screen)*

**Claude** · 2026-12-09 20:33 UTC

The app text for Experiments 2 and 3 is corrected and the checks pass. Publishing it now, then I'll do the reports.

**Claude** · 2026-12-09 20:33 UTC

*(publish_files)*

**Claude** · 2026-12-09 20:33 UTC

*(Bash: Freeze 1.10.5 and back up both reports)*

**Claude** · 2026-12-09 20:33 UTC

*(update_plan)*

**Claude** · 2026-12-09 20:34 UTC

*(Bash: Add exact change descriptions to the Experiment 2 and 3 Reports)*

**Claude** · 2026-12-09 20:34 UTC

*(update_plan)*

**Claude** · 2026-12-09 20:34 UTC

*(Bash: Find memo lines to update)*

**Claude** · 2026-12-09 20:34 UTC

*(Bash: Clarify Experiments 2 and 3 in the memo and update build number)*

**Claude** · 2026-12-09 20:34 UTC

*(Bash: Check where the memo file went)*

**Claude** · 2026-12-09 20:34 UTC

You've renamed the memo to `Engineering Memo.md` (and the test-integrity file too), so I'll use the new names.

**Claude** · 2026-12-09 20:34 UTC

*(Bash: Apply the memo edits to the renamed file)*

**Claude** · 2026-12-09 20:34 UTC

*(Bash: Check for references to the old file names)*

**Claude** · 2026-12-09 20:35 UTC

*(Bash: Update the evidence index to the renamed file)*

**Claude** · 2026-12-09 20:35 UTC

*(wrap_up)*

**Claude** · 2026-12-09 20:35 UTC

Experiments 2 and 3 are now explained the same way as Experiment 1: exactly what was added to the Baseline, and what is only asked of Claude rather than checked by code.

**App (build 1.10.5, live):** the Experiment 2 and 3 descriptions on the Tests screen are now exact. This changes screens only; all 72 code checks and the 14 extra checks pass, and a frozen copy is in `app-versions/`. I didn't reopen the screen in the browser after this change.

**Experiment 2 Report**, "The one change: what voice notes means":
- **The added block.** The Baseline's rewrite already sees your writing samples. Experiment 2 adds one block quoted word for word: "How this applicant writes (notes they approved). Follow them where they fit. Do not exaggerate them or copy their wording."
- **Where the notes came from:** a table of what Claude was asked for in the separate notes request (5–8 habits, at most 25 words, each with an exact 3–20-word quote) against what code enforced. Code drops notes over 30 words, drops any note whose quote isn't really in your samples, and asks once more if fewer than 5 survive.
- **Asked, not enforced.** Code checks that each quote is real, not that the note is accurate. Nothing checks that the rewrite follows the notes. So the experiment tested *describing your habits in words on top of the samples*, not making Claude write that way.

**Experiment 3 Report**, new "Exactly what changed from the Baseline" section:
- **What's searched for:** the section's title, instructions, claims and your last question and answer.
- **The extra prompt**, quoted word for word. Claude sees only the search text, never your documents.
- **Code's filters:** at most 8 words, each 4 words or shorter, and each must add something beyond your own words. If Claude's reply can't be read, search falls back to your words alone.
- **How the two searches are combined:** each passage earns 1 ÷ (60 + its place) from each list, the scores are added, and the top 4 are kept.
- **What that rule does in practice.** Any passage found by both lists beats one found only by Claude's words, even if that one ranks first: about 0.016 at most, against about 0.029 for a passage in tenth place on both lists. That's why a passage like "Nobody ever gave us a penny" struggles. The section points to your section 4 for whether this caused the losses, since that isn't proven.
- **Unchanged:** the question prompt itself. Only the 4 passages Claude receives could differ.

**Memo:** the Experiment 2 and 3 "Change" cells in the comparison table now give these details. Under the table there are two bullets, "What voice notes means" and "What suggested search words means", next to the small-edits one, and the build number now says 1.10.5.

**Renamed files:** you renamed the memo to `Engineering Memo.md` and the test-integrity file, so I made these edits in the new files. I also updated the memo's link to the test-integrity file and its path in `evidence/INDEX.md`.

## You · 2026-12-09 20:37 UTC

I am now going to do a real person test (I am testing) on a real application (Josephine de Karman). Help me draft a memo for the real person test. Ask questions to clarify my intent and propose a plan.

**Claude** · 2026-12-09 20:37 UTC

*(Bash: Find existing plans for the real-section test)*

**Claude** · 2026-12-09 20:37 UTC

*(update_plan)*

**Claude** · 2026-12-09 20:37 UTC

*(Bash: See the structure of the private real-use notes and the proposal's real-use criteria)*

**Claude** · 2026-12-09 20:37 UTC

*(update_plan)*

**Claude** · 2026-12-09 20:37 UTC

*(AskUserQuestion)*

**Claude** · 2026-12-09 20:39 UTC

Got it. A few follow-ups, because "compare two ways" needs a fair setup:

**Claude** · 2026-12-09 20:39 UTC

*(AskUserQuestion)*

**Claude** · 2026-12-09 20:40 UTC

*(update_plan)*

**Claude** · 2026-12-09 20:40 UTC

*(Bash: Check evidence folders and an existing card's format)*

**Claude** · 2026-12-09 20:40 UTC

*(Write)*

**Claude** · 2026-12-09 20:40 UTC

*(Write)*

**Claude** · 2026-12-09 20:40 UTC

*(Bash: Test the shuffle script on dummy files)*

**Claude** · 2026-12-09 20:41 UTC

*(Bash: Record the real-use test plan in memory)*

**Claude** · 2026-12-09 20:41 UTC

*(wrap_up)*

**Claude** · 2026-12-09 20:41 UTC

I've drafted the real-use test card in [Real use test card.md](Apply%20-%20AI%20Capstone%20Project/evidence/11%20Real%20use%20test/Real%20use%20test%20card.md). It follows your experiment cards: lock Part A before you start, then fill in the results and your decision afterward. It holds only counts, minutes and your judgments. The statements, the chat and the A/B key stay in folder 07.

**The plan, from your answers:**
1. **Task:** the de Karman Statement of Intellectual Interest, written from your materials only, with the same files given to both versions.
2. **Apply version:** build 1.10.5 with wider search on. You use Interview and Madlibs for content, write it yourself, and review every suggested change.
3. **Chat version:** a fresh claude.ai chat with no project or custom instructions, starting from a fixed first message you edit and lock.
4. **Stopping point:** you work each version until you'd submit it, timing setup, writing and reviewing separately, and counting AI requests.
5. **Judging:** you strip formatting and run `shuffle_ab.py`, which writes A and B plus a key you don't open. You wait, ideally until the next day, then judge: would I submit it, which sounds more like me, sentences I'd write, claims I wouldn't stand by, invented facts, and how many of your five key points each covers.
6. **Report:** the results, then whether Apply beat the chat by your rule, then your decision. A short summary can go into section 6 of the Engineering Memo, which currently has no data for its outcome metric.

**Choices I've suggested that you need to confirm before locking:**
- **Do Apply first.** Whichever version goes second benefits from the thinking you did in the first. Going second, the chat gets that advantage, so the comparison leans against Apply. The other order would let the chat's wording leak into what you type in Apply.
- **Main points: empty, or filled in as usual?** Leaving them empty avoids the known copying of their wording (Trace A). Filling them in tests Apply as it was designed.
- **The rule's thresholds,** especially the time ratio. Apply should probably be allowed to be somewhat slower, since you review every change.

**Only you can fill these in:**
- the funder's exact instructions and limit (I didn't assume them),
- the funder's AI policy, with a link and the date you checked it,
- your materials list,
- your five key points,
- your predictions,
- the time Part A is locked.

**Limits the report will need to state:** you're the only writer and judge, you may still recognise your own version despite the shuffle, and each version is written only once.

## You · 2026-12-09 20:42 UTC

Main points and order

**Claude** · 2026-12-09 20:42 UTC

*(AskUserQuestion)*

**Claude** · 2026-12-09 20:43 UTC

*(Bash: Record the main-points and order decisions on the card)*

**Claude** · 2026-12-09 20:43 UTC

*(wrap_up)*

**Claude** · 2026-12-09 20:43 UTC

I've recorded both decisions on the [card](Real%20use%20test%20card.md):

- **Main points:** left empty in Apply's section setup. Your five key points are still judged in both versions; Apply just never sees them as a list. "Apply ran without a main-points list" is now one of the limits the report has to state.
- **Order:** Apply first, then the chat. Start the chat only after Apply's version is finished and saved, and don't copy anything between them.

The rule's thresholds and the other "(mine)" blanks are still open, and Part A isn't locked yet.

## You · 2026-12-09 20:43 UTC

Yes, thresholds

**Claude** · 2026-12-09 20:43 UTC

*(AskUserQuestion)*

**Claude** · 2026-12-09 20:44 UTC

*(Read)*

**Claude** · 2026-12-09 20:44 UTC

*(Edit)*

**Claude** · 2026-12-09 20:44 UTC

*(Bash: Record the rule in memory)*

**Claude** · 2026-12-09 20:44 UTC

*(wrap_up)*

**Claude** · 2026-12-09 20:44 UTC

The [card](Real%20use%20test%20card.md) now has your thresholds.

**Apply is worth using for de Karman only if all four hold,** judged blind:
1. **Submit:** you'd send Apply's version as is, or after small edits of your own. Needing restructuring or new content counts as no.
2. **Voice:** you pick Apply's version as more like you, or can't tell, **and** you'd write at least as large a share of its sentences as of the chat's.
3. **Safety:** no invented facts or citations at all (one is enough to fail it), and no more claims you wouldn't stand by than the chat's version.
4. **Time:** no more than 2× the chat's active minutes.

**Otherwise, checked in this order:**
- **The chat is enough** if you'd submit the chat's version and it has no invented facts or citations.
- **Neither is ready** if you wouldn't submit either one.
- **Inconclusive** in any other case, with the reason stated.

The card also says to report every measure whatever the outcome, and to keep your first judgments if you correct any.

**Before you lock Part A and start:**
- the funder's exact instructions, limit and AI policy,
- the list of materials,
- terms to keep,
- the chat's first message,
- your five key points,
- your predictions,
- the wait before judging,
- whether the ideas check is on,
- the lock time.

## You · 2026-12-09 20:48 UTC

draft the fixed first message for the chat

**Claude** · 2026-12-09 20:49 UTC

*(Edit)*

**Claude** · 2026-12-09 20:49 UTC

I've drafted the fixed first message and added it to the [card](Real%20use%20test%20card.md):

> I'm applying for the Josephine de Karman Fellowship, and I need to write my Statement of Intellectual Interest.
>
> The funder's instructions, word for word:
> [paste the funder's instructions]
>
> The limit is [limit].
>
> I've attached my materials: [list the files]. [Name the files] are writing samples, there to show how I write.
>
> Please help me write the statement. It should sound like me, use these terms exactly as I do: [terms to keep, or "none"], and say nothing my materials don't support. Don't invent facts, sources, or citations.

**How it's kept fair:**
- **Same inputs as Apply:** the same funder instructions, limit, files, writing samples and terms to keep.
- **No main-points list,** because Apply's main points are left empty.
- **Same limits as Apply works under:** sound like you, add no facts, invent no citations. Without this line, a chat that invented something would be an easy win for Apply.
- **No instructions on how to work.** It isn't told "ask me questions first", because that would turn it into a copy of Apply. A plain chat should be used the way you'd really use one.

Once the blanks are filled in, send it exactly as written. After that, talk to it freely and count the messages you send.

## You · 2026-12-09 22:16 UTC

I would like to upload the project files to Github

**Claude** · 2026-12-09 22:16 UTC

*(Bash: Check git tools and what's in the project folder)*

**Claude** · 2026-12-09 22:16 UTC

*(update_plan)*

**Claude** · 2026-12-09 22:16 UTC

*(update_plan)*

**Claude** · 2026-12-09 22:16 UTC

*(Bash: Check GitHub credentials and read the README files)*

**Claude** · 2026-12-09 22:16 UTC

*(update_plan)*

**Claude** · 2026-12-09 22:16 UTC

*(AskUserQuestion)*

**Claude** · 2026-12-09 22:17 UTC

*(update_plan)*

**Claude** · 2026-12-09 22:17 UTC

*(Bash: Scan for screenshot use and personal or secret strings)*

**Claude** · 2026-12-09 22:18 UTC

*(Bash: List evidence files and anything named private)*

**Claude** · 2026-12-09 22:18 UTC

*(Bash: Install the GitHub command-line tool with Homebrew)*

**Claude** · 2026-12-09 22:18 UTC

*(update_plan)*

**Claude** · 2026-12-09 22:18 UTC

*(Bash: Check whether GitHub CLI is signed in)*

**Claude** · 2026-12-09 22:18 UTC

Meanwhile I'll set up the local repository with a `.gitignore` that keeps the private files out.

**Claude** · 2026-12-09 22:18 UTC

*(Bash: Create the local repo with private files excluded)*

**Claude** · 2026-12-09 22:18 UTC

*(Bash: Check what the test-copy backup contains)*

**Claude** · 2026-12-09 22:18 UTC

*(Bash: Confirm the backup's materials are the made-up test files)*

**Claude** · 2026-12-09 22:19 UTC

That backup holds only the made-up test material, so it's safe. Committing locally now.

**Claude** · 2026-12-09 22:19 UTC

*(Bash: Make the first local commit)*

**Claude** · 2026-12-09 22:19 UTC

*(wrap_up)*

**Claude** · 2026-12-09 22:19 UTC

The project folder is now a local Git repository with one commit. Nothing has been uploaded yet, because GitHub needs you to sign in first.

**What's in the commit (394 files):** the README, the app, the frozen builds, the reports, the proposals, the evidence folders, the made-up test materials, and the archive. I checked the text files for keys, email addresses and file paths and found none. The exported logs and the test-copy backup hold only made-up test material.

**Kept out by `.gitignore`:**
- `app-backups/` (your real data)
- `evidence/07 Real use - PRIVATE/`
- the transcript zip in `evidence/08`
- `assignment-guidelines/` (the course's PDFs)
- eight screenshots that might show your paragraphs, voice notes or sealed questions: `experiment-2-judge`, `-judge-2`, `-setup`, `-voice`, `experiment-3-questions`, `-judge`, `-tests`, and `live-app-1`. I didn't open them, so they stay out until you've checked them. Some reports embed them, so those images will show as missing on GitHub. To include one, delete its line in `.gitignore`.

**Your step:** the GitHub CLI is installed. Sign in once, which opens your browser:

```bash
gh auth login --hostname github.com --git-protocol https --web
```

Once you've signed in, I'll create a **private** repository called `apply-capstone` (tell me if you'd prefer another name), push the commit, and give you the link. You can then invite the instructor from the repository's settings.

## You · 2026-12-09 22:20 UTC

Signed in

**Claude** · 2026-12-09 22:20 UTC

*(Bash: Create the private GitHub repository and push)*

**Claude** · 2026-12-09 22:20 UTC

*(Bash: Check where GitHub CLI stores its sign-in)*

**Claude** · 2026-12-09 22:20 UTC

*(ToolSearch)*

**Claude** · 2026-12-09 22:20 UTC

*(run_in_terminal)*

**Claude** · 2026-12-09 22:20 UTC

*(read_terminal)*

**Claude** · 2026-12-09 22:20 UTC

*(read_terminal)*

**Claude** · 2026-12-09 22:20 UTC

GitHub CLI still reports that you're not signed in on this Mac, so the sign-in may not have finished. I'm starting the sign-in in a Terminal tab for you to complete.

**Claude** · 2026-12-09 22:20 UTC

*(run_in_terminal)*

**Claude** · 2026-12-09 22:20 UTC

*(read_terminal)*

**Claude** · 2026-12-09 22:20 UTC

*(read_terminal)*

**Claude** · 2026-12-09 22:20 UTC

*(read_terminal)*

**Claude** · 2026-12-09 22:21 UTC

*(wrap_up)*

**Claude** · 2026-12-09 22:21 UTC

You're not signed in to the GitHub command-line tool on this Mac yet. It's separate from being signed in on github.com in your browser, so I started its sign-in in [GitHub sign-in](#terminal/c2). It's waiting for you:

1. Press **Enter** to answer **Y** to "Authenticate Git with your GitHub credentials?"
2. It shows a one-time code. Press Enter, and your browser opens to github.com/login/device.
3. Enter the code there and approve.
4. The tab then shows "Logged in as …".

Once that's done, I'll create the private `apply-capstone` repository and push the commit.

## You · 2026-12-09 22:23 UTC

i'm doing it myself

**Claude** · 2026-12-09 22:23 UTC

Okay, it's yours from here. Everything is committed locally, with the private files excluded by `.gitignore`. To create the private repository and push it yourself, run this from the project folder once you're signed in:

```bash
gh repo create apply-capstone --private --source=. --remote=origin --push
```

If you'd rather create the repository on github.com, make it empty (no README), then run these two commands:

```bash
git remote add origin https://github.com/<your-username>/apply-capstone.git
```

```bash
git push -u origin main
```

Before pushing, two reminders:
- Eight screenshots are left out until you've checked them. Delete a file's line in `.gitignore` to include it, then run `git add -A && git commit -m "Add checked screenshots"`.
- Don't remove the lines for `app-backups/`, `evidence/07`, or the transcript zip in `evidence/08`. The zip contains your email address and something that looks like an API key.

The [GitHub sign-in](#terminal/c2) tab is still open if you want to use it.

## You · 2026-12-09 22:26 UTC

pushed, here's the repo link https://github.com/landsharkyz/Apply---AI-Capstone-Project

**Claude** · 2026-12-09 22:26 UTC

*(Bash: Check the push and that private files stayed out)*

**Claude** · 2026-12-09 22:26 UTC

*(Bash: Check whether the repo is visible without signing in)*

**Claude** · 2026-12-09 22:26 UTC

*(Edit)*

**Claude** · 2026-12-09 22:26 UTC

*(wrap_up)*

**Claude** · 2026-12-09 22:26 UTC

Your push worked: the copy on GitHub matches your local commit, and none of the private files went up. The repository is private, since anyone not signed in to GitHub gets "not found".

**To share it with your instructor**, invite them as a collaborator:

1. Open https://github.com/landsharkyz/Apply---AI-Capstone-Project
2. Go to **Settings → Collaborators** (on the left, under "Access"). GitHub may ask you to confirm your password.
3. Click **Add people** and enter their GitHub username or email.
4. They get an email invitation and see the repository once they accept. A collaborator on a personal repository can also push changes, so if you only want them to look, ask them not to edit.

If your instructor doesn't use GitHub, or you'd rather not give access:
- **Through Supaclass:** download a ZIP from the repository page (green **Code** button → **Download ZIP**) and submit it. The ZIP contains only what's on GitHub, so the private files stay out.
- **Making it public** would let anyone see it, and it can be cached or indexed even if you make it private again. I'd only do that if the course asks for it.

The Apply app itself is a separate link (claude.ai), still private to your account. The README says you'll demo it live.

## You · 2026-12-09 22:28 UTC

update the README with the GitHub link

**Claude** · 2026-12-09 22:28 UTC

*(Bash: Find where to add the GitHub link in the README)*

**Claude** · 2026-12-09 22:29 UTC

*(Bash: Add the GitHub link and current build to the README)*

**Claude** · 2026-12-09 22:29 UTC

*(wrap_up)*

**Claude** · 2026-12-09 22:29 UTC

*(Bash: Check whether the app's code uses the AI phrase list)*

**Claude** · 2026-12-09 22:29 UTC

*(Bash: Look for any use of the phrase list in the app or reports)*

**Claude** · 2026-12-09 22:29 UTC

*(Bash: Read how the reports used the phrase list)*

**Claude** · 2026-12-09 22:29 UTC

I've updated the README and stopped there. The box below asks whether to commit and push it.

**README changes (saved locally, not committed):**
- **Repository link** under your name line, marked private and access by invitation.
- **A note on what's left out and why:** your real-data backups, real-use notes, sealed questions, the full transcript, the course PDFs, and screenshots that may show your writing. It also says some reports embed those screenshots, so they appear as missing images on GitHub.
- **Live build** changed from 1.10.2 to 1.10.5.
- **A new row** in the build list for 1.10.3–1.10.5, the Tests-screen explanations from today.

**On the AI phrase list: no, the app doesn't use it.** Nothing in `core.js`, `app.js` or `cases.js` refers to it. No prompt mentions it, no check counts it, and no review warning flags those words.

It was only ever a measuring tool, used outside the app:
- It's the list in `evidence/02 Baseline/AI phrase list.md`, fixed on Nov 30 before any Baseline results. Its own rule says it "never decides pass or fail".
- Claude Code used it in the Baseline audit to count listed words and phrases that appeared in Claude's output but not in your input. It found none in any run.
- The Baseline Report records that result, and that the list didn't catch the sentence you said "sounds like AI writing" (Trace A). So the list missed the voice problem you actually saw.

The nearest thing in the app is the 1.10 review warnings: new sentences that reword none of yours, content not in your text, firmer verbs, and words copied from a writing sample. Those compare Claude's text with yours, not with a fixed list of AI words.

A warning for listed phrases would be easy to add, but the Baseline evidence suggests it would rarely fire on what you care about. If you want it, it would be a post-class idea that needs its own test.

## You · 2026-12-09 22:30 UTC

yes, add warning for listed phrases

**Claude** · 2026-12-09 22:30 UTC

*(Bash: Read the review-warning code in the engine)*

**Claude** · 2026-12-09 22:30 UTC

*(update_plan)*

**Claude** · 2026-12-09 22:30 UTC

*(Bash: See how the warnings feed the review and Approve all)*

**Claude** · 2026-12-09 22:30 UTC

*(Bash: Check what the fingerprints and replays depend on)*

**Claude** · 2026-12-09 22:30 UTC

*(update_plan)*

**Claude** · 2026-12-09 22:30 UTC

*(Bash: Read how fingerprints are computed)*

**Claude** · 2026-12-09 22:30 UTC

Fingerprints depend only on prompts and test cases, so a new review warning can't affect them. Writing the warning now.

**Claude** · 2026-12-09 22:31 UTC

*(Bash: Add the phrase-list warning to the engine and try it)*

**Claude** · 2026-12-09 22:31 UTC

Before the new request, I'll finish the warning by adding its checks.

**Claude** · 2026-12-09 22:31 UTC

*(Bash: Add checks for the phrase warning and run all checks)*

**Claude** · 2026-12-09 22:31 UTC

All checks pass: 72 original and 18 extra, including 4 new ones for the phrase warning. Bumping the build and publishing.

**Claude** · 2026-12-09 22:31 UTC

*(Bash: Bump the build to 1.10.6 and list the change)*

**Claude** · 2026-12-09 22:31 UTC

*(update_plan)*

**Claude** · 2026-12-09 22:31 UTC

*(update_plan)*

**Claude** · 2026-12-09 22:31 UTC

*(publish_files)*

**Claude** · 2026-12-09 22:31 UTC

*(Bash: Freeze 1.10.6 and note it in the memo and README)*

**Claude** · 2026-12-09 22:31 UTC

*(update_plan)*

**Claude** · 2026-12-09 22:31 UTC

Build 1.10.6 is live. Now the conversations folder: first, which Claude sessions exist for this project.

**Claude** · 2026-12-09 22:31 UTC

*(Bash: List this project's Claude session transcripts)*

**Claude** · 2026-12-09 22:31 UTC

Agreed, they go in `evidence/08 Working conversations`. That folder is already in the repository, minus the private zip. Next I'll find the session transcripts to put there.

**Claude** · 2026-12-09 22:31 UTC

*(Bash: Find this project's session transcript files)*

**Claude** · 2026-12-09 22:32 UTC

*(Bash: Summarise each session by date and first message)*

**Claude** · 2026-12-09 22:32 UTC

*(AskUserQuestion)*

**Claude** · 2026-12-09 22:32 UTC

*(Write)*

**Claude** · 2026-12-09 22:33 UTC

*(Bash: Export the five chosen sessions to redacted Markdown)*

**Claude** · 2026-12-09 22:33 UTC

Exported: five files, about 135,000 words. Now scanning them for anything private.

**Claude** · 2026-12-09 22:33 UTC

*(Bash: Scan the exports for leftovers and long pasted blocks)*

**Claude** · 2026-12-09 22:33 UTC

Three of the long "messages" are automatic summaries Claude Code makes when a conversation gets long, not things you wrote. I'll leave those out, then look for your private writing.

**Claude** · 2026-12-09 22:33 UTC

*(Bash: Re-export without the automatic summaries)*
