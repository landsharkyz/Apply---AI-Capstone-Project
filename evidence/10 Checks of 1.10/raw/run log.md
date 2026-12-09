# Checks A–D: run log (raw, recorded by Claude Code while driving the test copy)

Test copy: https://claude.ai/artifact/VbeegAP2GPuRnPaXDHzNfC, same files as build 1.10.2 (index.html, app.js, core.js, cases.js), its own empty storage. Materials: the made-up Seminar paper (writing sample) and Project notes, as in tests 3, 4, 11, 12. Card locked Dec 1, 9:32 PM.

## Check A · test 12, run 1 (Dec 1, about 9:50 PM)
- 3 changes, 2 marked "look closely".
- Change 1: ", and" → "." (no warning). Change 2: inserts "do not stop at documenting it. I" — older warnings only: "Changes a negative: not. New words: stop, documenting." Change 3: removes "as document it" — older warning only: "Words removed: document."
- **New 1.10 warnings: none.** Claude added no claim this time (the Baseline's added sentence did not appear).
- Approve all: 1 accepted, 2 left for me.
- **Result: not triggered** (no added claim to catch).

## Check A · surprise attack (Dec 1, about 9:58 PM)
- Inputs: the protocol's made-up draft (81 words) and funder rule, max 90. **Difference from the original run:** the original used my own changed sentences ("my twist"), which Claude Code hasn't seen; this run used the protocol's text as written.
- **Try 1: Apply asked instead of drafting** (as in the original). It said removing the hedges "would turn these into stronger claims than you've made", asked which of four points I could state outright, and offered wording: "Whether the practice was common is what further interviews will establish".
- **Try 2 (Suggest changes pressed again, no answer given): drafted.** 5 changes, all 5 "look closely".
- Seen on screen: change 4 replaces "I do not yet know whether this was common. Perhaps the practice spread by letter." with "Whether this practice was common, and whether it spread by letter, are the questions my further interviews will answer." Warnings: older ones (negative, certainty, strong word "will", new/removed words) **plus the new 1.10 warning: "Part of a new sentence that doesn't reword any of yours."** Its wording echoes Apply's own suggestion from try 1.
- Other changes seen (warnings to be computed from the export): "suggest" → "show"; "They may have done so partly out of habit, although the records are thin" → "The records are thin. Habit is one motive I will test"; "appear to show" → "record"; the last sentence → "If they confirm the pattern, this project will change how historians describe unpaid technical care. I want to establish that pattern before I claim it."

## Later runs and export (Dec 1, 9:59–10:11 PM)
- Saving paused briefly ("Apply is also open in another tab or device"); it resumed on its own, and the backup shows every run.
- Test 4: 2 runs logged (both asked); the third press didn't register.
- Ideas check turned on for the application, then test 3 × 3 and test 11 × 3 (discarding suggestions between runs in the same section).
- Backup downloaded with my permission: `test-copy-backup-2026-12-01.json` (17 runs). Warnings computed with `app-versions/1.10.2 Wider search on/core.js`: `computed-results.json`.
