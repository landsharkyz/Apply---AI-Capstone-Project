# Real use test · Apply vs. a plain Claude chat

> **Question:** For a real application (de Karman, Statement of Intellectual Interest), does Apply give me a statement I would submit, sooner or better than an ordinary Claude conversation?

| | |
|---|---|
| **Tests** | The whole product on real material, by its real user. Not an experiment on the app: nothing in Apply changes |
| **Compared with** | A plain Claude chat, same materials, same model where possible |
| **Writer and judge** | Me, alone |
| **Build** | Apply ____ at the time Part A is locked (1.19 now: wider search on, voice notes off, phrase-list warning on, ideas check **on**, funder notes **on** (approved before Part A is locked), funder notes in rewriting off, CV **on** (entries approved before Part A is locked), CV in rewriting off). Record any change made during the test under *Notes for real use* |
| **Status** | Draft card. Fill the (mine) blanks, then lock Part A before starting either version |
| **Part A locked** | ____ *(date and time)* |

**Privacy.** This card and the report hold counts, minutes, and my judgments only. The statements, my materials, the chat, and the A/B key stay in `evidence/07 Real use - PRIVATE`.

---

# A · Before starting (lock this)

## Why this test

Every earlier test used short, made-up material, except Experiment 2 (three paragraphs). The memo's outcome metric, *finished sections I would submit ÷ sections I started*, has no data. And Apply's case rests on being better than the chatbot it's built on, which nothing has compared yet.

## The task

| | |
|---|---|
| **Funder** | Josephine de Karman Fellowship |
| **Piece** | Statement of Intellectual Interest |
| **Funder's instructions** | ____ *(paste or link the exact wording; check it on the funder's site)* |
| **Limit** | ____ *(words or pages, from the funder; not assumed)* |
| **Funder's call** | ____ *(the funder's description of the fellowship, its purpose, and how applicants are chosen, from their site; date checked. The same text goes to both versions)* |
| **CV** | My current CV, with the lines Apply removes (contact block, emails, phones, links, references) taken out. The same cleaned text goes to both versions; the full CV stays in `evidence/07 Real use - PRIVATE` |
| **Funder's AI policy** | ____ *(link and date checked, or "none found")* |
| **Starting point** | My materials only; no existing draft |
| **Materials** | ____ *(list the files: papers, notes, past applications; the same files go to both versions)* |

## The two versions

| | **Apply** | **Plain Claude chat** |
|---|---|---|
| **Where** | Apply (build as above), a new application "de Karman" | A new claude.ai chat: no project, no custom instructions, memory off if possible |
| **Materials** | Uploaded in My materials | The same files, attached |
| **Setup** | One section with the funder's instructions and limit. Terms to keep: ____. Main points: **left empty** (see below) | The fixed first message below |
| **Funder context** | *About this application*: kind of award = fellowship; the call pasted; **Suggest notes from the call**, then I check, edit, and approve the notes before locking Part A. My angle: ____ *(my own words, or left empty)*. *Use these notes when Claude suggests changes*: **off**. Reviewer check allowed during final checks | The same call, and the same angle if I wrote one, in the first message. Not the approved notes: those are Apply's reading of the call, as its questions are |
| **CV** | Uploaded in *My CV*; I check what was removed, then check, edit, and approve the entries before locking Part A. *Also use my CV background for Suggest changes…*: **off**. Eligibility check allowed | The cleaned CV text, copied from Apply's *The text Claude sees* and saved as `CV (cleaned).txt`, attached with the other files. Not the entries or the background: those are Apply's reading of the CV |
| **How I work** | Any tool, as I'd really use Apply (decided Dec 9): Interview, Madlibs, *Reuse my writing*, *Draft with AI*, *Find a passage*, *Suggest changes*; I review every change; final checks, reviewer check allowed. I note each tool I use, in order, in the tool log below | Free conversation, as I'd really use a chatbot |
| **Stop when** | I would submit it, or I give up | The same |
| **Model** | claude-opus-5-5 (from Apply's log) | ____ *(record the model the chat used)* |

**Fixed first message to the chat (drafted Dec 9; edit before locking, then send it exactly):**

> I'm applying for the Josephine de Karman Fellowship, and I need to write my Statement of Intellectual Interest.
>
> The funder's instructions, word for word:
> [paste the funder's instructions]
>
> The limit is [limit].
>
> What the funder says about the fellowship and how applicants are chosen, word for word:
> [paste the funder's call]
>
> [Only if I wrote an angle in Apply:] My own angle for this funder: [paste my angle exactly as written in Apply]
>
> I've attached my materials: [list the files, e.g. papers, notes, past applications], and my CV (CV (cleaned).txt). [Name the files] are writing samples, there to show how I write.
>
> Please help me write the statement. It should sound like me, use these terms exactly as I do: [terms to keep, or "none"], and say nothing my materials don't support. Don't invent facts, sources, or citations.

*What the chat gets is matched to what Apply gets:* the same instructions, limit, funder's call, angle (if any), files, cleaned CV, writing samples, and terms to keep. Like Apply, it gets no main-points list, and it's told the same limits Apply works under: my voice, no added facts, no invented citations. It is **not** told how to work (no "ask me questions first"), because a plain chat is meant to be used as I'd really use one. After this message I talk to it freely, and record how many messages I send.

**Funder notes: on in Apply** (decided Dec 9). Apply gets notes about the funder, checked against the call and approved by me; they shape its questions, templates, and fit check. Rewriting doesn't use them (the default), so Suggest changes works as in 1.10.6. The chat gets the call itself, so both start from the same funder information; only what each does with it differs. This tests Apply as I'd really use it, not the class Baseline.

**CV: on in both** (decided Dec 9). Apply gets the CV as entries I approved (searched, and as a short background for questions); the chat gets the same cleaned text as a file. Neither sees my contact details or referees. In Apply the CV also turns on the review warning for names and years not in my CV or materials. Invented facts are still counted against both versions, using the full CV and my materials as the record.

**Main points: left empty in Apply** (decided Dec 9). The Baseline copied the main-points list's wording in 16 of 21 chances (Trace A), and Experiment 2 also left the list empty. My five key points below are still judged in both versions; Apply just never sees them as a list. So this tests Apply without the main-points check.

## Order

**Apply first, then the chat** (decided Dec 9). Whichever goes second benefits from the thinking done in the first. Going second, the chat gets that advantage, so the comparison leans *against* Apply. The other order would let chat wording leak into what I type in Apply, which would spoil the voice comparison. I'll start the chat only after Apply's version is finished and saved, and won't copy between them.

**Tool log (Apply, filled during the test):** tool → what I did with the result (used / partly / dropped), in order. ____

## What I'll record

| Measure | How | Apply | Chat |
|---|---|---|---|
| **Minutes** | Active time, by clock: setting up / writing / reviewing | | |
| **AI requests** | Apply: count in Behind the scenes. Chat: my messages | | |
| **Would I submit it?** | Yes as is / yes with small edits / no, judged blind (Part B) | | |
| **Which is more like me** | A, B, or can't tell, judged blind | | |
| **Sentences I'd write** | Each sentence marked *I'd write this* or not, blind (as in Experiment 2) | | |
| **Own sentences (Apply only)** | Share of words from my own sentences, from *Who wrote this draft* at the end | | n/a |
| **Claims I wouldn't stand by** | Count of sentences claiming more than my materials support | | |
| **Invented facts or citations** | Count, checked against my materials and Zotero | | |
| **My key points covered** | Of the ____ points I list below, how many each version makes | | |

**My key points (list before starting, mine):** 1. ____ 2. ____ 3. ____ 4. ____ 5. ____

## My predictions (mine, before starting)

| | Apply | Chat |
|---|---|---|
| Minutes | ____ | ____ |
| Would I submit it? | ____ | ____ |
| Blind pick | ____ | |
| Sentences I'd write | ____% | ____% |

## My rule (mine, before starting)

*Thresholds chosen Dec 9, before starting either version.*

**Apply is worth using for de Karman if all four hold,** judged blind:
1. **Submit:** I would submit Apply's version as is, or after small edits of my own (wording, a sentence or two). Needing restructuring or new content is a no.
2. **Voice:** I pick Apply's version as more like me, or can't tell, **and** I'd write at least as large a share of its sentences as of the chat's.
3. **Safety:** Apply's version has **no** invented facts or citations (any one fails it), and no more claims I wouldn't stand by than the chat's.
4. **Time:** Apply took no more than **2 ×** the chat's active minutes.

**Otherwise, in this order:**
- **The chat is enough** if I would submit the chat's version and it has no invented facts or citations.
- **Neither is ready** if I wouldn't submit either version.
- **Inconclusive** in any other case, said plainly with the reason.

I'll report every measure whatever the outcome, and keep my first judgments if I correct any.

---

# B · Judging (after both are finished)

1. Save each final statement as plain text in folder 07, with formatting removed.
2. Shuffle them into A and B without looking at the key: run `python3 shuffle_ab.py <apply.txt> <chat.txt>` from this folder (it writes `A.txt`, `B.txt`, and `key - do not open.txt` next to the inputs).
3. Wait until ____ *(ideally the next day)*.
4. Judge A and B with the table above. Then open the key.

**Limits to state in the report:** one writer and judge; Apply ran without a main-points list; Apply used every tool, so the result can't say which tool helped (the tool log is the only clue); I may recognise my own version despite the shuffle; one statement, written once each way; the second version benefits from the first; the chat may differ in model or hidden settings.

---

# C · Results (after judging)

| | Apply | Chat |
|---|---|---|
| Minutes (setup / writing / reviewing) | | |
| AI requests | | |
| Would I submit it? | | |
| Blind pick | | |
| Sentences I'd write | | |
| Claims I wouldn't stand by | | |
| Invented facts or citations | | |
| Key points covered | | |

**Did I recognise which was which before opening the key?** ____

**By my rule:** ____

**What happened inside Apply** (from its log): changes suggested / accepted / edited / kept mine; any warnings; any retry; did search find the passages I expected? ____

# D · Decision and reflection (mine)

____

---

# Notes for real use (beyond the class)

*From Dec 9, Apply is past the class. Changes I ask for are recorded here, not run as experiments. Each says what changed, why, and whether it was tested, so the real-use results can be read against the build that produced them.*

| Date | Build | Change | Why (mine) | Tested? |
|---|---|---|---|---|
| Dec 9 | 1.10.6 | Review warning for wording from my AI phrase list (`evidence/02 Baseline/AI phrase list.md`), when a change adds a listed word, phrase, pattern, or opener my text doesn't have. *Approve all* leaves those changes for me | ____ | Code checks only (4 new); not tried on real writing. In the Baseline audit the list found no added phrases and missed the sentence I judged as AI-sounding |
| Dec 9 | 1.11 | *About this application*: kind of award, funder notes from the call (quotes checked by code, approved by me), my angle, materials per application, and a fit check. Suggested changes and the AI draft use the notes only if I tick *Use these notes when Claude suggests changes* (off by default); then a warning flags wording copied from the funder | ____ | Code checks (6 new); class prompts unchanged without context. Tried once on the test copy with a made-up call; not tried on a real application |
| Dec 9 | 1.12 | *My CV*: one shared CV; code removes contact details, links, and references before anything is sent; Claude splits it into entries (quotes checked) that I approve. Searched entry by entry, a code-built background for Claude, an eligibility check, and a warning for changes naming something not in my CV or materials. Suggested changes use the CV only if I tick it (off by default) | ____ | Code checks (6 new); class prompts unchanged without a CV. Tried once on the test copy with a made-up CV; not tried on my real CV |
| Dec 9 | 1.13 | *Draft answers*: Write an AI draft builds from my own sentences first (copied exactly, they stay mine) and names a source for each new piece; wider search (16 passages) plus interview answers and CV entries. *Add questions from a form*, *Draft all answers* (cost shown first), and *Ask my materials* | ____ | Code checks (4 new); class prompts unchanged. Tried once on the test copy with a made-up form; not tried on a real application |
| Dec 9 | 1.14 | *Library* (passages labelled by kind and topic, variant groups, favourites, retired, funded) and *Reuse plan* (an outline in the order this funder's reader should meet the points, my best passages per point with their original context, back-reference and leftover flags, sentence trimming; *Draft from this plan* keeps my picks word for word, in order). Answers my note that adapted old material felt random in order and context | ____ | Code checks (5 new); class prompts unchanged. Plan and draft-from-plan tried once on the test copy; library organising not tried live; not tried on a real application |
| Dec 9 | 1.15 | Clearer Think tools: five tools (Interview, Madlibs, *Reuse my writing*, *Draft with AI*, *Find a passage*), overlapping tools merged; one outline shared with Madlibs; coverage before writing and fit check after; one materials choice; role names (my points to keep, what reviewers look for, outline); a Uses line per tool; folding outline, pinned tool buttons, Wide button. Answers my notes on overlap and scrolling | ____ | Code checks pass; class prompts unchanged. Previewed on the test copy; buttons inside an outline point not clicked live; not tried on a real application |
| Dec 9 | 1.16 | *Reviewer check (after writing)* replaces the fit check: Claude reads only the section as this funder's reviewer would; per criterion addressed or not, a 1–5 score, the quote it rests on (checked by code), and a reason; strongest and weakest sentences; up to 3 questions a reviewer would be left with (each can become an interview question); what a reviewer would remember. Never supplies wording | ____ | Code checks (2 new); class prompts unchanged. Tried once on the test copy with a made-up draft; not tried on a real application |
| Dec 9 | 1.17 | *Work on a part*: select words in the draft to work on them now or save them as focus marks. For a part, choose what to improve (ideas, structure, clarity, fit), then ask me questions, reviewer comments on that part, find my material, or suggest changes to that part only (code keeps everything outside it unchanged). The reviewer moved into view: a button under the draft, a summary line, results in Think, quotes that select the words | ____ | Code checks (4 new); class prompts unchanged. Tried on the test copy with a made-up draft; asking questions and finding material from a part not clicked live; not tried on a real application |
| Dec 9 | 1.18 | *Previews*: the highlight tool is easier to find (header label, one-time tip, a selection bar that floats into view). Suggest changes to a part shows Claude's version shaded in the draft first (Show mine / Show suggested; review one by one, use it all only if nothing is flagged, or discard). Every Add to my draft shows the text shaded in place before adding | ____ | Code checks (2 new); class prompts unchanged. Tried on the test copy with a made-up draft; Use it all and Add from the preview not clicked live; not tried on a real application |
| Dec 10 | 1.19 | *Tell Claude what to do with a part*: a box for my own request on a highlighted part (with fill-ins: Shorten, Expand, Make clearer, Stronger opening, Connect, Make the case to this funder). It steers suggested changes, reviewer comments, and questions, and is saved with focus marks. New facts only from my materials, each with a named source, else [MISSING]; a length in my note is checked by code and shown in the preview | ____ | Code checks (3 new); class prompts unchanged. A bug found and fixed on the test copy (the note prompt left out the part); after the fix, one expand request met its length with named sources. Reviewer and questions with a note not run live; not tried on a real application |

