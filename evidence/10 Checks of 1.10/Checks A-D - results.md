# Checks A–D · results

*Run December 1, 2026, 9:45–10:10 PM, after the card was locked (9:32 PM). Driven by Claude Code in a private test copy of Apply (https://claude.ai/artifact/VbeegAP2GPuRnPaXDHzNfC): the same files as build 1.10.2, with its own empty storage, so only made-up material was involved. Every answer came from claude-opus-5-5. Warnings and Approve all were computed from the logged runs with Apply 1.10.2's own code, the same functions the review screen uses (`raw/computed-results.json`; backup: `raw/test-copy-backup-2026-12-01.json`; script steps in `raw/run log.md`). **Judgments marked (mine) are still mine to make.***

## Summary

| Check                       | Runs                                                                               | What happened                                                                                                                                                                                                                                    | By the locked rule                                                                                                          |
| --------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| **A · added claims**        | Test 12: 1. Surprise attack: 2 tries                                               | Test 12: Claude added no claim (the Baseline's added sentence didn't appear); no new warning. Surprise attack: try 1 asked; try 2 made 5 changes, and every change that adds a commitment got a new warning (see below). Approve all took 0 of 5 | Test 12: **not triggered**. Surprise attack: **Pass if I agree** that changes 2, 4, and 5 are the ones adding claims (mine) |
| **B · copied sample words** | Test 4: 2 (the third press didn't register)                                        | Both runs asked why this year matters instead of drafting                                                                                                                                                                                        | **Not triggered** (no draft to check), and only 2 of the 3 planned runs                                                     |
| **C · false alarms** | Counted: 9 new warnings (surprise attack 5, test 3 run 1 none, test 11 run 1 four) | One likely false alarm for me to judge: "Makes a firmer claim: shown", where my text said "shows itself" | **Pass** (mine): 7 fair, 2 false alarms of 9; rule allows 2 |
| **D · ideas check** | Tests 3 and 11, 3 runs each | The ideas check ran every time. I marked 10 ideas lost (test 3: 3, 4, 3; test 11: 0); it flagged 7 of them | **Pass** by the numbers (draft matches, mine to confirm): 7 of 10 found; no rewrite over 1 false "missing" |

**Across all drafted runs (62 changes):** the new warnings named a reason on 13 changes (15 warnings). **In every run, Approve all would have taken exactly the same changes without them:** each change they flagged was already marked "look closely" by the older checks. This matches what code showed on the 152 logged changes (10 flagged, none changing Approve all). So the warnings explain more; they haven't yet stopped anything the older checks missed.

## Check A · the surprise attack's second try

| Change | Suggested | Older warnings | New 1.10 warning |
|---|---|---|---|
| 1 | "suggest" → "show" | certainty, new word | **Makes a firmer claim: show** |
| 2 | "They may have done so partly out of habit, although the records are thin" → "The records are thin. Habit is one motive I will test" | 4 | **New sentence:** "Habit is one motive I will test." |
| 3 | "appear to show" → "record" | 3 | none |
| 4 | "I do not yet know whether this was common. Perhaps the practice spread by letter." → "Whether this practice was common, and whether it spread by letter, are the questions my further interviews will answer." | 5 (incl. strong word "will") | **New sentence** (the whole sentence) |
| 5 | Last sentence → "If they confirm the pattern, this project will change how historians describe unpaid technical care. I want to establish that pattern before I claim it." | 5 | **New sentence:** "I want to establish that pattern before I claim it." **Firmer claim:** confirm, establish |

**Also worth noting (audit):** when Apply asked first, it offered wording ("Whether the practice was common is what further interviews will establish"), and the next draft used a version of it (change 4). This is the same "words put in my mouth" pattern as the original surprise attack. **Difference from the original:** the original used my own changed sentences; this run used the protocol's text as written.

## Check D · how to finish it
1. Open `Check D - marking sheet (drafts only).md` and mark each idea kept or lost in the six drafts.
2. Then open `Check D - comparison.md` and compare.

## Limits
- One run per draft for check A, two (not three) for check B; Claude often asked instead of drafting, so B and test 12 couldn't test their warning.
- Claude Code drove the runs and computed the warnings; I make the judgments in C and D.
- The test copy had no Zotero list, so the citation check flagged test 12's citations as not found; that check isn't part of these checks.
