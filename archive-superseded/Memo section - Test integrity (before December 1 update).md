# Test integrity: how I guard against gaming (draft for the memo)

*Drafted by Claude Code from my records on December 1, 2026. I will check it and put it in my own words. Lines marked (mine) are for me to fill in.*

---

**Why this matters.** A test can be passed without the writing being good. It happened in my Baseline: Claude was given a list of claims to keep, and it copied the list's wording in 16 of 21 cases. The check was satisfied, while other ideas were lost. Claude didn't need to intend this. It did what the check rewarded.

**Four ways the results could be gamed**

| Source | Risk | What I did | What remains |
|---|---|---|---|
| Claude, writing | Satisfies the checks instead of the purpose | It never sees the pass rules, judging questions, or test names. I counted copied wording, lost ideas, and added claims separately | It still sees the limit, the protected terms, the claims list, and any check it failed before its retry |
| Claude Code, building | Fits the app to tests it wrote | Versions were frozen before their official runs. Experiment rules were fixed before coding. The app's engine contains no test-specific code | The same AI wrote the app, the tests, the rules' options, and the audits |
| Me, judging | Passes a close call, or recognizes a version | Versions were hidden for the writing ratings, idea counts, and Experiment 2. First judgments are kept | I am the only judge, and judged some results quickly |
| Reporting | Shows only the best result | The first finished set stays official. Repeats are labeled extra | Nothing limits how many repeats I run |

**What these guards caught**
- **The copied-wording count** showed a problem that pass or fail missed.
- **The logs** showed that I had wrongly passed tests 4 and 13. I corrected both and kept my first judgments.
- **The control** in Experiment 2 showed that my marks could be used: I'd write 88% of my own sentences, and needed 80%.
- **An accidental second set** copied 4 of 12 claims in test 3 instead of 8. I used the planned set, because choosing after seeing the results wouldn't be fair.

**What they missed**
- Test 12 passed although Claude added a claim. My rule covered only citations, so nobody was asked.
- Two of Experiment 2's safeguards were weak: I approved all eight voice notes unedited, and judged in about six minutes.
- Apply's marking screen split a citation in all three texts. The result didn't change, but I found it only afterward.

**How I know the tests didn't shift.** The current app replays all 48 completed runs in my Experiment 1 export, which includes the Baseline runs, with the same requests, results, and code scores. Before a repeat, it compares a fingerprint of the tests and instructions with the frozen version's.

**What I would add**
1. **Sealed tests** that I write myself, with rules, and show to neither Claude Code nor Apply until the app is final. **Done? (mine)** ____
2. **Drafts that should fail,** such as pasted checklist sentences, to see whether the tests pass them anyway. **Done? (mine)** ____
3. **Rejudging three results** on another day, without looking at my first answers. **Done? (mine)** ____
4. **A second judge** who isn't me. **Done? (mine)** ____
5. **The claims list used only for checking,** not given to the writer. This would be its own experiment.

**What no safeguard fixes.** I am one person judging my own app, mostly with short, made-up texts. These guards make bias easier to see. They can't rule it out. Claude's hosting may also add instructions I can't see.

**In one sentence (mine):** ____
