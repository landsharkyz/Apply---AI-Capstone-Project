# Proposal - checking the latest version

*Exported from Claude Code. Your messages and Claude's visible replies only; tool output and hidden reasoning are left out. Email addresses, keys, long strings and home-folder paths are replaced automatically.*

## You · 2026-11-10 07:32 UTC

is the AI capstone proposal latest version the best, clearest, evidence-supported, and faithful to my own idea and voice it could be?

**Claude** · 2026-11-10 07:32 UTC

*(Read)*

**Claude** · 2026-11-10 07:32 UTC

*(Bash: Find capstone proposal files and list the project folder by recency)*

**Claude** · 2026-11-10 07:32 UTC

*(Bash: List capstone folder and Obsidian vault drafts)*

**Claude** · 2026-11-10 07:32 UTC

*(Read)*

**Claude** · 2026-11-10 07:32 UTC

*(Read)*

**Claude** · 2026-11-10 07:32 UTC

*(Read)*

**Claude** · 2026-11-10 07:32 UTC

*(Read)*

**Claude** · 2026-11-10 07:32 UTC

*(Read)*

**Claude** · 2026-11-10 07:32 UTC

*(Read)*

**Claude** · 2026-11-10 07:32 UTC

*(ToolSearch)*

**Claude** · 2026-11-10 07:32 UTC

*(WebSearch)*

**Claude** · 2026-11-10 07:32 UTC

*(WebSearch)*

**Claude** · 2026-11-10 07:32 UTC

*(WebSearch)*

**Claude** · 2026-11-10 07:33 UTC

**Not quite.** v03 covers every rubric item and is clear and honest about n = 1, but it is thin on evidence, flatter than your own voice, and has a few fixable errors.

## Fix before submitting
1. **The paid API conflicts with the course rule.** The guidelines say to use tools you can access without paying and to "ask for help before spending money." Part E states a ~$20 pay-as-you-go budget as the plan. Lead with the free path (experiments by hand in the Claude app) and frame the API as "pending instructor approval."
2. **There is no process evidence.** The guidelines ask for screenshots or source links, and 15 points go to "visible evidence and reasoning." v03 has none. The cheapest fix is to run your "first experiment" now (one paragraph, free rewrite vs. edit operations) and paste a screenshot, plus links to the three funder pages.
3. **The de Karman deadline may be off by a day.** You list Jan 28, 2027. Last cycle's deadline was Jan 29, 2026, and UPenn's listing gives a tentative Jan 29, 2027. I couldn't reach the PCF portal, so check it there.
4. **The PDF has two formatting slips.** The header still reads "Capstone proposal v02," and the diagram breaks across pages 4–5, clipping the Export box.

## Evidence that is weaker than it reads
- **Grantable:** an aggregator listing these fellowships does not show demand for writing tools. Cut it or replace it.
- **"Conversations with colleagues":** say what one of them said, or drop it. As written it is an unsupported claim propping up a 4/5 on n = 1.
- **"Some funders are adopting policies that limit AI-generated applications":** this has no source. Name one or label it an assumption.
- **"Special consideration for humanities":** I found this only on secondary listings, so link the PCF wording.
- **RAG "powers the citation check":** that check is a deterministic Zotero lookup, not retrieval. A grader could probe it in the one-on-one.

## Logic gaps a grader could probe
- **The 80% "my own wording" target is undefined for Madlibs.** The template words are the AI's, so a filled-in template may fail your own metric and your success criterion ("every sentence that isn't mine was explicitly approved"). Say how scaffold text is counted.
- **Experiment 2 is confounded.** Writing the same section three ways means the second and third passes benefit from the first. Use three comparable sections, or rotate the order and name the limitation.
- **The baseline is never named.** The guidelines want experiments "after the baseline." Say that the free rewrite (A) and Direct input are the baselines.
- **The Madlibs example is inconsistent.** It mixes `______`, `...` and `....`, so it is unclear what is a blank.

## Faithfulness to your idea and voice
- **AI detectors reversed.** v01 said the output "must pass AI detectors (failing would result in disqualifying your application)." v03 says detector scores are not used because they are unreliable. Both can be true, but your original stake has disappeared. One sentence restores it: detectors are a real risk to you, but too unreliable to use as a metric.
- **"Enhance" became "preserve."** v01 wanted a tool that enhances creativity and brainstorming. v03 is almost entirely defensive (flag, limit, verify, decline), and creativity survives only as one self-rating in Experiment 2.
- **Your motive and bluntness are gone.** "Takes time away from research and creation" and "AI slop won't cut it" were cut. The movie-of-the-book line is the only sentence that still sounds like you. Putting the first of these back into Part A would help.
- **The audience narrowed** from "creatives and academics" to humanities PhD candidates. That is right for scope, but note the wider group as the eventual audience if you still mean it.

I haven't changed any files. I can apply these edits to the vault markdown for you to re-export.

Sources:
- [UPenn CURF: Josephine de Karman](https://curf.upenn.edu/content/josephine-de-karman)
- [Pasadena Community Foundation: de Karman Fellowship](https://pasadenacf.org/scholarships/josephine-de-karman-fellowship/)
- [SHAFR: Marilyn Blatt Young Dissertation Completion Fellowship](https://shafr.org/dissertation-completion-fellowship)
- [SHOT: The Kranzberg Fellowship](https://www.historyoftechnology.org/about-us/awards-prizes-and-grants/the-kranzberg-fellowship/)
- [Grantable: de Karman listing](https://grantable.co/grants/[long string removed])

## You · 2026-11-10 07:33 UTC

~/Library/CloudStorage/OneDrive-Personal/school_iMAP/TAC\ 376\ Engineering\ AI\ Products/AI\ Capstone\ Project/Capstone\ proposal\ v03.pdf this is my latest capstone proposal. help me work on it.

**Claude** · 2026-11-10 07:33 UTC

*(Bash: Check modification times of proposal PDFs and vault drafts)*

**Claude** · 2026-11-10 07:33 UTC

*(Read)*

**Claude** · 2026-11-10 07:34 UTC

*(Agent: Fetch de Karman deadline)*

**Claude** · 2026-11-10 07:35 UTC

*(Write)*

**Claude** · 2026-11-10 07:35 UTC

I've finished a revised draft, saved as a new file so v02 is untouched: `~/Library/CloudStorage/OneDrive-Personal/Obsidian Vault/TAC 376 Engineering AI Products/Capstone proposal v04.md`. It still needs exporting to PDF from Obsidian; I haven't rendered it, so check the diagram page when you do.

One correction to my earlier review: the de Karman deadline in your draft was right. The PCF page says January 28, 2027, 11:59 PM PT, and it also carries the "special consideration … Humanities" line, which I now quote.

What changed from v03:

- **Voice:** Part A now opens with your v01 sentences ("takes time away from research and creation", "AI slop won't cut it"). I also put back the media-scholar example and the "enhance, not replace" aim.
- **AI detectors:** the risk of being flagged is back in the problem statement, with a line in Scoring saying detectors are a real risk but too unreliable to use as a metric. The funder-policy claim is now labelled an assumption.
- **Evidence:** the Grantable claim is cut. The colleague conversations are now described as informal and undocumented, so counted as an assumption. A Sources section links the three funder pages and says plainly that no prototype test has been run yet.
- **Paid API:** it is now "the one paid piece, pending approval," with a by-hand fallback in the Claude app if it isn't approved.
- **Retention metric:** "my own wording" is defined as words you typed. Template text counts as model text, and retention is reported per mode.
- **Experiments:** baselines are named. Experiment 2 now uses a different section per mode and states the n = 1 limitation.
- **Capabilities:** the citation check is described as a code lookup, not retrieval.
- **Diagram:** it now runs left to right on its own page, with each box marked LLM or code. The Trace log node is replaced by a one-line note under the diagram.
- **Small fixes:** the Madlibs example uses consistent blanks, and the date is now November 9.

Things for you to check or decide:

- **Title line:** the "Capstone proposal v02" header in the PDF is Obsidian printing the file name. Turn off "Include file name as title" in the export dialog.
- **Desirability 4/5:** I left your score, but with Grantable gone it rests on your own need alone. A 3/5 would be easier to defend; your call.
- **Colleagues sentence:** if you can state what one colleague actually said, replace my wording with that.
- **Added hypothesis:** I added "Interview produces the framings I rate as most original" to Experiment 2 so the creativity claim is tested. Delete it if that isn't your expectation.
- **Screenshot:** if you have time, run the by-hand Experiment 1 and paste a screenshot above Sources, then delete the "no prototype yet" line.

## You · 2026-11-10 07:37 UTC

is this a viable product? are there any improvements to my proposal to be made to improve viability?

**Claude** · 2026-11-10 07:37 UTC

*(Read)*

**Claude** · 2026-11-10 07:38 UTC

*(Edit)*

**Claude** · 2026-11-10 07:38 UTC

*(Edit)*

**Claude** · 2026-11-10 07:38 UTC

**As a personal tool, yes. As a business, it is weak.** Your 3/5 is fair if you say that plainly, and the guidelines accept a personal-use product as long as you explain how its costs are covered.

## Why it works as a personal tool
- It runs locally on your own API key, so there is no hosting cost.
- A run costs an estimated few cents to $1, against awards of roughly $4,000 (Kranzberg), $15,000 (SHAFR) and $28,000 (de Karman).
- You have three real applications to use it on this cycle.

## Why it is weak as a business
- **Students are poor payers.** They have little money, apply a few times a year, and stop needing it when they graduate.
- **The selling point is restraint.** Competing tools promise to write the application; Apply promises to write less. That appeals to a careful minority.
- **The corpus is not a moat.** A chatbot with uploaded files can already draw on your corpus. What it can't do is enforce limits in code: edits applied only from a listed set, deterministic checks, and a refusal to draft.
- **You can't show it wins.** Awards are announced months later and depend on much more than the prose, so you can only measure time saved and how much of the text stays yours.

## What I changed in v04
I rewrote the Viability section and one sentence in Part A; the score stays at 3/5.

- **Personal and product cases are separated.** The personal case states how costs are covered and compares cost per run to the award sizes.
- **The institution is named as the likelier payer.** A fellowship office or writing center could plausibly endorse a tool that refuses to ghostwrite and exports a record of who wrote what. This is labelled as an assumption you haven't tested.
- **Reuse is named as what brings a user back.** It stays a stretch goal for the build.
- **The biggest uncertainty is sharper.** It now asks whether "keeps you the author" is a reason to choose Apply or to skip it.
- **There is a concrete next step.** The project measures cost per run and time per section; after the course you would show the change log to one writing-center or fellowship-office staff member.
- **Part A no longer claims a chatbot "doesn't hold my corpus."** It now says the difference is that Apply's limits are enforced in code.

Check two things before you export: the award figures come from the funder pages and listings I searched, so confirm the SHAFR and Kranzberg amounts. And the institutional-endorsement line is my reasoning, not something you told me, so cut it if you don't believe it.
