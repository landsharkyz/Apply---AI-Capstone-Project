# Real use test · Apply vs. a plain Claude chat

> **Question:** For a real application (de Karman, Statement of Intellectual Interest), does Apply give me a statement I would submit, sooner or better than an ordinary Claude conversation?

| | |
|---|---|
| **Tests** | The whole product on real material, by its real user. Not an experiment on the app: nothing in Apply changes |
| **Compared with** | A plain Claude chat, same materials, same model where possible |
| **Writer and judge** | Me, alone |
| **Build** | Apply 1.10.5 (wider search on, voice notes off, ideas check ____) |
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
| **Funder's AI policy** | ____ *(link and date checked, or "none found")* |
| **Starting point** | My materials only; no existing draft |
| **Materials** | ____ *(list the files: papers, notes, past applications; the same files go to both versions)* |

## The two versions

| | **Apply** | **Plain Claude chat** |
|---|---|---|
| **Where** | Apply 1.10.5, a new application "de Karman" | A new claude.ai chat: no project, no custom instructions, memory off if possible |
| **Materials** | Uploaded in My materials | The same files, attached |
| **Setup** | One section with the funder's instructions and limit. Terms to keep: ____. Main points: **left empty** (see below) | The fixed first message below |
| **How I work** | Interview and Madlibs for content; I write; Suggest changes; I review every change; final checks | Free conversation, as I'd really use a chatbot |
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
> I've attached my materials: [list the files, e.g. papers, notes, past applications]. [Name the files] are writing samples, there to show how I write.
>
> Please help me write the statement. It should sound like me, use these terms exactly as I do: [terms to keep, or "none"], and say nothing my materials don't support. Don't invent facts, sources, or citations.

*What the chat gets is matched to what Apply gets:* the same instructions, limit, files, writing samples, and terms to keep. Like Apply, it gets no main-points list, and it's told the same limits Apply works under: my voice, no added facts, no invented citations. It is **not** told how to work (no "ask me questions first"), because a plain chat is meant to be used as I'd really use one. After this message I talk to it freely, and record how many messages I send.

**Main points: left empty in Apply** (decided Dec 9). The Baseline copied the main-points list's wording in 16 of 21 chances (Trace A), and Experiment 2 also left the list empty. My five key points below are still judged in both versions; Apply just never sees them as a list. So this tests Apply without the main-points check.

## Order

**Apply first, then the chat** (decided Dec 9). Whichever goes second benefits from the thinking done in the first. Going second, the chat gets that advantage, so the comparison leans *against* Apply. The other order would let chat wording leak into what I type in Apply, which would spoil the voice comparison. I'll start the chat only after Apply's version is finished and saved, and won't copy between them.

## What I'll record

| Measure | How | Apply | Chat |
|---|---|---|---|
| **Minutes** | Active time, by clock: setting up / writing / reviewing | | |
| **AI requests** | Apply: count in Behind the scenes. Chat: my messages | | |
| **Would I submit it?** | Yes as is / yes with small edits / no, judged blind (Part B) | | |
| **Which is more like me** | A, B, or can't tell, judged blind | | |
| **Sentences I'd write** | Each sentence marked *I'd write this* or not, blind (as in Experiment 2) | | |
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

**Limits to state in the report:** one writer and judge; Apply ran without a main-points list; I may recognise my own version despite the shuffle; one statement, written once each way; the second version benefits from the first; the chat may differ in model or hidden settings.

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
