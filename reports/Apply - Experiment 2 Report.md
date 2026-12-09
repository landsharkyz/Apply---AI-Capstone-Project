# Experiment 2 Report · Rewriting With vs. Without Voice Notes

*Does telling Claude how I write make its rewriting sound more like me?*

**Name:** Faye Yan Zhang
**Run:** December 1, 2026
**Build:** 1.3.1, compared with the Baseline
**Decision:** Undo, by my rule. Afterward, as a separate choice, I added voice notes as an option that is off by default

> **How this report was made:** the marks and picks are mine. Results come from the exported marks file, and Claude Code recomputed them from my private record. **(mine)** marks my own prediction or judgment. **(audit)** marks what Claude Code found. **(draft)** marks wording I haven't confirmed yet. Claude Code drafted parts of this report based on real experiment results, but all reviews and edits are my own. 

---

## Summary 

**The problem.** In the Baseline, Claude's rewriting sometimes sounded like AI. The test writing also sounded like AI, so I couldn't judge voice fairly.

**My idea.** If Apply described how I write and gave that description to Claude, the rewriting might sound more like me.

**What I did.** I used three paragraphs that I wrote without AI. Each was shortened twice: once by the Baseline, and once by the same Baseline with eight voice notes added. I judged the drafts with the versions hidden.

![[screenshots/experiment-2-setup.png]]

**What happened.**

|                                  |      Baseline      |                   With voice notes                   |  My original   |
| -------------------------------- | :----------------: | :--------------------------------------------------: | :------------: |
| Pairs I picked as more like me   |     **2 of 3**     | 1 of 3 (due to error in splitting text and citation) |       –        |
| Sentences I'd write              | 17 of 20 (**85%**) |                    16 of 21 (76%)                    | 22 of 25 (88%) |
| Drafts that changed what I meant |       0 of 3       |                        0 of 3                        |       –        |
| Made-up tests that newly failed  |         –          |                        0 of 4                        |       –        |

**My decision.** Undo, because I picked the Baseline in 2 of 3 pairs. That is my rule. Afterward, I added voice notes to the app as an option, off by default, so that they can be tested in real use.

**How sure I am.** Not very. Three pairs and one draft per version are too few to rule out chance. I also approved all eight notes without editing them, so this tested Claude's description of my voice more than mine. A mistake in Apply's marking screen also split one citation in all three texts. It changes the percentages slightly, but not the result.

**What I learned.** Describing my voice to Claude didn't make it sound more like me here. The Baseline was already close: I'd write 85% of its sentences, against 88% of my own. My materials may be too dry for voice notes to matter, but I didn't test that. This doesn't mean that voice notes are a bad feature. Voice is subjective, so more testing by people, in real use, is needed.

![[screenshots/experiment-2-voice.png]]

---

## 1. Predictions

|                                  | I predicted (mine) | Result |
| -------------------------------- | :----------------: | :----: |
| Pairs where I pick voice notes   |  At least 2 of 3   | 1 of 3 |
| Sentences I'd write, Baseline    |        50%         |  85%   |
| Sentences I'd write, voice notes |        75%         |  76%   |
| Sentences I'd write, my original |        100%        |  88%   |
| Made-up tests that newly fail    |         2          |   0    |

**When I wrote them:** "at least 2 of 3" is in the copy of the card that was locked before coding. I added the others later. The card was last saved at 9:40 AM, after the results at 9:37 AM.

**What this shows:** I was close on my predictions for voice notes and wrong about the Baseline. I expected it to sound much less like me than it did.

---

## 2. What I tested

**The one change: what "voice notes" means.** The rewrite itself works exactly as in the Baseline: Claude rewrites freely, sees my writing samples, and is told to "Match the voice of the writing samples." Experiment 2 adds one block to that prompt, after the samples:

> How this applicant writes (notes they approved). Follow them where they fit. Do not exaggerate them or copy their wording:
> – *(each approved note, one per line)*

Nothing else in the prompt, the checks, the retry, or the model changed. The two versions differ only by that block. The prompt is `rewritePrompt` in `app/core.js`.

**Where the notes came from.** A separate request, before any drafting, asks Claude to describe how I write from my samples only (`notesPrompt`):

| | What Claude is asked | What code enforces |
|---|---|---|
| **Number** | 5 to 8 notes | Keeps at most 8; asks once more if fewer than 5 survive |
| **Each note** | One specific, observable habit (sentence shape, connecting words, punctuation, how certain I sound…), at most 25 words; no praise, nothing that fits most writers, nothing about the subject | Drops any note over 30 words |
| **Evidence** | An exact quote of 3 to 20 words from my samples that shows the habit | Drops any note whose quote isn't in my samples word for word |

Then I could edit, delete, or add notes before approving them. In this experiment I kept all eight unedited.

**What is asked for, not enforced.** Code checks that each note quotes my samples, not that the note describes them well. And nothing checks that the rewrite follows the notes, or that it avoids copying their wording: "Follow them where they fit" leaves it to Claude. So the experiment tested *telling Claude about my habits in words, on top of the samples it already had*, not making it write that way.

| Setting             | Value                                                        |
| ------------------- | ------------------------------------------------------------ |
| Test writing        | Three paragraphs I wrote without AI: 161, 194, and 146 words |
| Limits (75%)        | 121, 146, and 110 words                                      |
| Claims list         | Left out of both versions for my paragraphs                  |
| Protected terms     | None set                                                     |
| Voice notes         | 8 kept as suggested, 0 edited, 0 written by me, 0 deleted    |
| Model that answered | claude-opus-5-5, for all six drafts                          |
| Drafts counted      | 6 of 6                                                       |

**Was it a fair comparison? (audit)** Yes, for the instructions. For each paragraph, the two versions' first instructions were the same except for the notes.

**How I judged it:**
1. I picked the draft in each pair that sounded more like me, or *can't tell*.
2. In nine texts (six drafts and my three originals, mixed), I marked each sentence *I'd write this* or *I wouldn't*.
3. Last, I said whether each draft changed what I meant.

Versions stayed hidden until I finished. My originals were the control: if I wouldn't write most of my own sentences, the marks couldn't be trusted.

**My rule, set before coding:**

| Decision | When |
|---|---|
| Keep | I pick voice notes in at least 2 of 3 pairs, I'd write at least 20 points more of its sentences, and nothing listed on the card gets worse |
| Undo | I pick the Baseline in at least 2 of 3 pairs, or any other harm listed on the card happens |
| Revise | Anything else, if the control worked |
| Inconclusive | I'd write less than 80% of my original's sentences |

The full rule is on the [Experiment 2 card](<../evidence/04 Experiment 2/Experiment 2 card.md>).

**A restart:** I locked one setup on November 30 at 6:54 PM, then started over at 6:57 PM with different test paragraphs, because the first ones came from a single application. The three I used came from three separate applications. Two of the three paragraphs were replaced; my two writing samples stayed the same. No drafts had been made and nothing had been judged.

---

## 3. Results

### My own paragraphs

| | Pair I picked | Baseline | Voice notes | My original |
|---|:---:|:---:|:---:|:---:|
| Paragraph 1 | **Voice notes** | 3 of 6 | 4 of 6 | 5 of 7 |
| Paragraph 2 | **Baseline** | 9 of 9 | 8 of 9 | 11 of 11 |
| Paragraph 3 | **Baseline** | 5 of 5 | 4 of 6 | 6 of 7 |
| **Total** | Baseline 2, voice notes 1 | **17 of 20 (85%)** | **16 of 21 (76%)** | **22 of 25 (88%)** |

*The columns on the right count sentences I'd write, as marked. In paragraph 1, Apply counted one citation sentence as two in each text; see "What I noticed" below.*

- **The control worked:** 88% of my own sentences, with 80% needed.
- **The two measures agreed** for every paragraph.
- **All six drafts met their limits**, and I said none changed what I meant.

![[screenshots/experiment-2-judge.png]]

![[screenshots/experiment-2-results.png]]

### Made-up tests (code only) as a quality check

| Test | Baseline | Voice notes |
|---|:---:|:---:|
| 2 · Completed Madlibs | Pass | Pass |
| 3 · Theory text over the limit | Pass | Pass |
| 11 · Unlisted ideas | Pass | Pass |
| 12 · Missing and mistaken citations | Pass | Pass |
| Checklist wording copied, tests 3 and 11 | 5 of 7 | 2 of 7 |

*One run each. The Baseline's copied counts are from its first runs.*

The copying fell in test 11, from 3 of 3 to none. Test 3 stayed at 2 of 4. This wasn't what I was testing, and it is one run with notes about my writing applied to made-up text. I don't count it as a success.

### What improved
- I preferred voice notes for paragraph 1, and would write one more of its sentences.
### What got worse
- I preferred the Baseline for paragraphs 2 and 3.
- I would write 9 percentage points fewer of the sentences overall.
- In paragraph 3, Claude split the ending into two short sentences, and I wouldn't write either.
- Voice notes needed a retry in paragraphs 2 and 3. The Baseline needed none.
- The middle draft time was 49 seconds instead of 21.

### What I noticed, and what surprised me (mine)
- The reason that I picked some Baseline results over the Experiment 2 results (using my voice notes) is that in a couple of the Experiment 2 sentences, the sentences were split into two parts at an unnatural location (for example, the ending of paragraph 3). I first gave a citation split as my example, but that split came from Apply's marking screen.
- This does not necessarily mean that voice notes are a bad feature; it just means more real-life testing is needed. Voice and suitability of a piece of writing is so subjective that human testing is needed. 

**What the record shows about split sentences (audit)**

| Split | Who split it | Where |
|---|---|---|
| Citation ("et al." separated from the year) | **Apply's marking screen,** not Claude. It treats the period in "et al." as the end of a sentence | Paragraph 1, in all three texts: my original, the Baseline, and voice notes |
| Sentence endings | **Claude** | Paragraph 3: where the Baseline ended with one 20-word sentence, voice notes ended with two 10-word sentences. I marked both "I wouldn't" |

- **The pairs showed whole drafts,** so the citation split couldn't have affected my picks. Paragraph 1 is also the pair where I picked voice notes.
- **The paragraph 3 split fits my reason** for picking the Baseline there. In paragraph 2, the only voice-note sentence I marked "I wouldn't" was also its short last one (10 words).
- **The citation split did affect my sentence marks.** I marked both pieces "I wouldn't" in all three texts. Counting the two pieces as one sentence:

| | Baseline | Voice notes | My original |
|---|:---:|:---:|:---:|
| As marked | 17 of 20 (85%) | 16 of 21 (76%) | 22 of 25 (88%) |
| Joined, if I'd still say "I wouldn't" | 17 of 19 (89%) | 16 of 20 (80%) | 22 of 24 (92%) |
| Joined, if I'd say "I'd write this" | 18 of 19 (95%) | 17 of 20 (85%) | 23 of 24 (96%) |

The official numbers stay as marked. Either way, the control still passes, the Baseline is still about 9 to 10 points ahead, and my rule's result doesn't change.

---

## 4. What happened inside: one run

**Run:** paragraph 3, with voice notes, December 1, 9:27 AM (run mx4yzqgbnixci)
**Why I chose it:** I picked the Baseline, and this pair had the largest difference in marks.

| Step          | What Apply did (audit)                                                     |
| ------------- | -------------------------------------------------------------------------- |
| Input         | My 146-word paragraph, limit 110                                           |
| Instructions  | The Baseline's instructions, two short writing samples, and my eight notes |
| First answer  | 111 words, one over the limit                                              |
| Check         | Code found the length problem                                              |
| Retry         | Apply told Claude the problem and asked again                              |
| Second answer | 105 words; every check passed                                              |
| My judgment   | I'd write 4 of 6 sentences, against 5 of 5 in the Baseline's draft         |

**The retry step worked.** It was never triggered in the Baseline's 19 official runs, so this is the first evidence for it: 111 words became 105, and 147 became 143 in paragraph 2.

**A pattern I could see only in the counts (audit):** this draft had four colons. My original had none, and the Baseline's draft had one. In the Baseline Report, I noted that two AI-sounding sentences used a colon after a term. I didn't mark colons specifically, so this is a possible clue, not a cause.

**The split ending (audit):** Claude split the ending into two 10-word sentences, where the Baseline had one 20-word sentence. I wouldn't write either. In this draft, the notes, the retry, or chance could be the cause.

**Another possible explanation:** the only two drafts that needed a retry were the two I didn't pick. The retry, the notes, or chance could explain the result. This test can't separate them.

**What this log can't show:** instructions added by Claude's hosting, and Claude's private reasoning.

---

## 5. What could have gone wrong

| Risk I listed beforehand | What happened |
|---|---|
| Missed limits | Not in the final drafts. Two first answers were one word over, and the retry fixed both |
| Lost or changed ideas | I marked none |
| Sentences that copy the notes | No run of 8 or more words was shared (audit) |
| Exaggerated style | Not measured. The extra colons in paragraph 3 may be a sign |
| Notes that are generic | Not checked. I approved all eight |
| Notes that reflect Claude's idea of good writing | Not checked. This is the main weakness |
| Made-up tests newly fail | None |
| *Not listed beforehand:* Apply splits a sentence wrongly | One citation in paragraph 1, in all three texts. The result doesn't change |
| *Not listed beforehand:* Claude splits a sentence unnaturally | Paragraph 3's ending (my impression; consistent with my marks) |

**The safeguard I skipped (audit):** my editing was meant to catch mistakes in Claude's description. I asked for suggestions twice. The second set of eight had no note that exactly matched the first set. I approved it about 15 seconds after it appeared, without changes.

**Why I approved the notes unchanged (mine):** I thought the notes were fair representations of my writing sample. However, the writing samples themselves present a dry, academic example of my writing. Perhaps a more diverse set of writing samples would yield better results. 

---

## 6. What I decided, and what to investigate next

**Decision:** Undo. I picked the Baseline in 2 of 3 pairs of comparisons, which is an Undo condition in my rule. Everyday writing in Apply still uses the Baseline unless I turn voice notes on.

**Could it be chance?** Yes. If both versions were equally good and I had to pick one each time, I'd pick the Baseline in at least 2 of 3 pairs half the time. The totals differ by only one sentence out of about 20. This doesn't show that voice notes make writing worse. It shows no sign that they helped.

**Was my rule a good one?** Partly. It led to a clear decision, and I followed it. But Keep needed 20 points more than the Baseline. The Baseline scored 85%, so Keep would have needed 105%, which is impossible. I assumed the Baseline would score lower. This didn't change the decision, because the pairs already called for Undo. Nor does the citation split: however it is counted, the Baseline stays 9 to 10 points ahead. A better rule would compare each version with my original.

**Why voice notes may not have helped (mine; a guess, not tested).** My application materials are quite dry already, so there may have been little voice to describe or lose. That fits the Baseline (85%) scoring close to my originals (88%). Unedited notes, retries, and chance could also explain it. To find out, I would try the same process on dry and more personal writing.

**Are voice notes in the app?** Yes, as an option that is off by default (build 1.4). I added it after the experiment, against Claude Code's advice. It is a separate choice and doesn't change the decision. **My reason (mine):** the result doesn't show that voice notes are a bad feature, and more real-life testing is needed. They might help with personal statements, or people with few writing samples, but that is a guess: the experiment found no benefit, and the option hasn't been tested for one. With it off, the rewriting request is identical to the Baseline's. Applicants can also write their own notes about **things to avoid**, such as a colon after a term.

**What I could test next (not chosen):**

| Possible problem | Evidence | Possible change |
|---|---|---|
| Notes I didn't shape | All eight approved unedited | Write or edit the notes myself, then compare again |
| My materials may be too dry for voice notes to matter | My impression; the Baseline was already close | Compare dry and more personal writing |
| AI-sounding patterns | Colons noted in the Baseline; more colons in one voice-note draft | A short "avoid" list, written by the applicant |
| Voice is subjective | I picked by feel; unnatural splits are part of my reason | Testing by several people, with their own writing and real applications |
| Apply splits sentences after "et al." | Paragraph 1, in all three texts | Fix the splitting before the next test, not in this one |
| Too little evidence | Three pairs, one draft each | More paragraphs and several drafts per version |
| Search misses passages in other words | Test 13 fails in every version | Better search, which code can measure |
| Checklist wording is copied | 16 of 21 in the Baseline | Keep the checklist away from the writer |

---

## 7. What I learned

1. **What I expected:** voice notes would make the rewriting sound more like me.
2. **What happened, and where the proof is:** I picked the Baseline in 2 of 3 pairs and would write more of its sentences. The proof is in `evidence/04 Experiment 2`.
3. **What my measures got right and wrong:** using my own writing with a control was much better than the 1–5 rating in Experiment 1, because I could check my marks against my own sentences. But I judged quickly: about six minutes passed between the last draft and the results. My answers might differ on another day. Apply's marking screen also split one citation. Claude Code knew that abbreviations could split, and warned me, but hadn't fixed it before I ran the test.
4. **What I would keep:** hidden pairs, the unchanged original, and marking each sentence.
5. **What is still unproven:** whether notes I wrote or edited would help; whether other writers would find the same; whether the sentence splits come from the notes; and how much results vary. Voice and suitability are subjective, so this needs people.
6. **What this says about the product:**
   - **Desirability:** *Observed:* on my own writing, the Baseline sounded nearly as much like me as my originals did. *Still assumed:* that I'd choose Apply for a real application.
   - **Feasibility:** *Easier:* Apply can suggest notes with exact quotes from my samples, and none of the 16 suggestions was dropped by code. Useful notes are harder, because someone has to check them.
   - **Viability:** asking people to check notes takes time. I didn't spend much, which suggests other people might not either.

**Is voice still the biggest problem? (mine)** The Baseline did better on my own writing than on made-up writing, but I used different measures. ____

**Limits of this test:** I am the only writer and judge. There were three paragraphs and one draft per version. I'd recognize my own writing, and may recognize Claude's. The paragraphs were only shortened, so this says nothing about interviews, Madlibs, or adapting old text. Claude Code built the app, drafted the rule's options, and drafted parts of this report.


![[screenshots/experiment-2-results.png]]
