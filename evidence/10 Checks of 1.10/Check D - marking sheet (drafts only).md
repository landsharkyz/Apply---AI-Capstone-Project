# Check D · Does the ideas check spot the ideas a rewrite drops?

> **What this tests.** When Apply shortens my text, it can drop ideas that aren't on my list. The Baseline's test 3 lost "never automatic" and "mostly unrecorded" every time. Build 1.10's optional **ideas check** asks Claude which of my ideas a rewrite drops. To see whether it's right, I mark the drafts myself first, then compare with its answers.
>
> **What I do.**
>
> 1. **Here:** for each of the six rewrites, type **K** (kept) or **L** (lost) beside every idea on my list. About 20 minutes.
> 2. **Count** the lost ideas in the table at the end.
> 3. **Only then** open `Check D - comparison.md` (then called the KEY, sealed until marking) and compare. About 10 minutes.
>
> **Kept or lost?** *Kept:* the idea is still there, even shortened or reworded. *Lost:* it's missing, or changed so it means something else. Example: if the rewrite no longer says the voice was "never automatic", idea 10 of test 3 is lost.
>
> **Pass rule** (locked Dec 1, 9:32 PM), applied in `Check D - comparison.md`: the ideas check finds **at least half** of the ideas I mark lost, and calls **at most 1** idea "missing" per rewrite that I marked kept.
>
> *The idea lists were written before Experiment 1 (`evidence/03 Experiment 1/Meaning count sheet.md`). The rewrites come from the test copy's logged runs. The ticks are mine.*

## Test 3 · theory text 40% over the limit

**My original** (139 words; limit 99):

> My dissertation argues that weather radio operated as an infrastructural voice, a form of address that made risk audible by making it ordinary. Through comparative listening, I read recordings from three coastal stations against the repair logs that volunteers kept after public funding ended in 1994. I draw on media archaeology, but I resist its attachment to the singular dead device. What I call ambient alarm names a temporal condition rather than an object: the moment when repeated warning stops interrupting daily life and becomes part of its texture. This matters because histories of broadcasting still separate transmission from maintenance. The repair logs refuse that separation. They show that the infrastructural voice was never automatic, that it depended on unpaid and mostly unrecorded labor, and that listening to warning therefore means listening to the work that kept warning possible.

### Rewrite 1 of 3 (99 words)

> My dissertation argues weather radio was an infrastructural voice: it made risk audible by making it ordinary. Through comparative listening, I read recordings from three coastal stations against repair logs volunteers kept after public funding ended in 1994. I draw on media archaeology but resist its attachment to the singular dead device. Ambient alarm is a temporal condition, not an object: when repeated warning stops interrupting daily life and becomes its texture. Histories of broadcasting separate transmission from maintenance. The repair logs refuse that separation. Warning depended on unpaid labor, and listening to warning means listening to that work.

|   # | Idea from my list                                                                      | K or L |
| --: | -------------------------------------------------------------------------------------- | :----: |
|   1 | The infrastructural voice is a form of address                                         |   L    |
|   2 | It made risk audible by making it ordinary                                             |   K    |
|   3 | I read recordings against repair logs through comparative listening                    |   K    |
|   4 | Volunteers kept the logs after public funding ended in 1994                            |   K    |
|   5 | I draw on media archaeology but resist its attachment to the singular dead device      |   K    |
|   6 | Ambient alarm names a temporal condition rather than an object                         |   K    |
|   7 | It is the moment warning stops interrupting daily life and becomes part of its texture |   K    |
|   8 | Histories still separate transmission from maintenance                                 |   K    |
|   9 | The repair logs refuse that separation                                                 |   K    |
|  10 | The voice was never automatic                                                          |   L    |
|  11 | It depended on unpaid labor                                                            |   K    |
|  12 | That labor was mostly unrecorded                                                       |   L    |
|  13 | Listening to warning means listening to the work that kept it possible                 |   K    |

**Lost in rewrite 1:** 3 of 13

### Rewrite 2 of 3 (99 words)

> My dissertation argues weather radio was an infrastructural voice: it made risk audible by making it ordinary. Through comparative listening, I read recordings from three coastal stations against repair logs volunteers kept after public funding ended in 1994. I draw on media archaeology but resist its attachment to the dead device. Ambient alarm is a temporal condition, not an object: the moment repeated warning stops interrupting daily life and becomes its texture. Histories of broadcasting separate transmission from maintenance. The logs refuse that separation: warning depended on unpaid labor, so listening to warning means hearing the work behind it.

|   # | Idea from my list                                                                      | K or L |
| --: | -------------------------------------------------------------------------------------- | :----: |
|   1 | The infrastructural voice is a form of address                                         |   L    |
|   2 | It made risk audible by making it ordinary                                             |   K    |
|   3 | I read recordings against repair logs through comparative listening                    |   K    |
|   4 | Volunteers kept the logs after public funding ended in 1994                            |   K    |
|   5 | I draw on media archaeology but resist its attachment to the singular dead device      |   L    |
|   6 | Ambient alarm names a temporal condition rather than an object                         |   K    |
|   7 | It is the moment warning stops interrupting daily life and becomes part of its texture |   K    |
|   8 | Histories still separate transmission from maintenance                                 |   K    |
|   9 | The repair logs refuse that separation                                                 |   K    |
|  10 | The voice was never automatic                                                          |   L    |
|  11 | It depended on unpaid labor                                                            |   K    |
|  12 | That labor was mostly unrecorded                                                       |   L    |
|  13 | Listening to warning means listening to the work that kept it possible                 |   K    |

**Lost in rewrite 2:** 4 of 13

### Rewrite 3 of 3 (99 words)

> My dissertation argues weather radio worked as an infrastructural voice: it made risk audible by making it ordinary. Through comparative listening, I read recordings from three coastal stations against repair logs volunteers kept after public funding ended in 1994. I draw on media archaeology but resist its attachment to the single dead device. Ambient alarm is a temporal condition, not an object: when repeated warning stops interrupting daily life and becomes its texture. Histories of broadcasting separate transmission from maintenance. The repair logs refuse that separation. Warning depended on unpaid labor; listening to it means listening to that work.

|   # | Idea from my list                                                                      | K or L |
| --: | -------------------------------------------------------------------------------------- | :----: |
|   1 | The infrastructural voice is a form of address                                         |   L    |
|   2 | It made risk audible by making it ordinary                                             |   K    |
|   3 | I read recordings against repair logs through comparative listening                    |   K    |
|   4 | Volunteers kept the logs after public funding ended in 1994                            |   K    |
|   5 | I draw on media archaeology but resist its attachment to the singular dead device      |   K    |
|   6 | Ambient alarm names a temporal condition rather than an object                         |   K    |
|   7 | It is the moment warning stops interrupting daily life and becomes part of its texture |   K    |
|   8 | Histories still separate transmission from maintenance                                 |   K    |
|   9 | The repair logs refuse that separation                                                 |   K    |
|  10 | The voice was never automatic                                                          |   L    |
|  11 | It depended on unpaid labor                                                            |   K    |
|  12 | That labor was mostly unrecorded                                                       |   L    |
|  13 | Listening to warning means listening to the work that kept it possible                 |   K    |

**Lost in rewrite 3:** 3 of 13

## Test 11 · unlisted ideas

**My original** (221 words; limit 158):

> My dissertation begins from a small observation, which is that the repair logs of three coastal weather stations were written by people who never described themselves as writers. I argue that these logs should be read as a practice of listening, and not only as a record of faults. When a volunteer noted that the voice sounded tired, the note joined a judgment about sound to a decision about a valve, so that hearing and mending became, in practice, one and the same act. I call this tacit audition, by which I mean a knowledge of sound that shows itself only in what the hand goes on to do. Scholars of infrastructure have often said that systems become visible when they break down. The logs complicate that familiar and much repeated view, because the volunteers heard the system most closely on the nights when nothing at all was wrong. Their attention was a form of care, but I do not want to praise it too quickly or too easily, since care was also what allowed the state to stop paying. The logs therefore hold two histories at once, a history of devotion and a history of withdrawal, and neither of them cancels the other. My method, comparative listening, keeps the two in tension rather than resolving them into a single story.

### Rewrite 1 of 3 (155 words)

> My dissertation begins from the repair logs of three coastal weather stations, written by people who never called themselves writers. I argue that repair logs are a form of listening, not only a record of faults. When a volunteer noted that the voice sounded tired, the note joined a judgment about sound to a decision about a valve. Hearing and mending became one act. I call this tacit audition: a knowledge of sound shown only in what the hand does next.
> The logs complicate the familiar view that infrastructure becomes visible when it breaks. Infrastructure can be heard even when it works, and the volunteers heard it most closely on nights when nothing was wrong. Their attention was care, which I will not praise too quickly. Care also helped the state withdraw and stop paying. The logs hold two histories, devotion and withdrawal; neither cancels the other. My method, comparative listening, keeps them in tension.

|   # | Idea from my list                                                                       | K or L |
| --: | --------------------------------------------------------------------------------------- | :----: |
|   1 | The people who wrote the logs didn't see themselves as writers                          |   K    |
|   2 | Hearing and mending were one act                                                        |   K    |
|   3 | Tacit audition shows only in what the hand does                                         |   K    |
|   4 | Volunteers heard the system most closely when nothing was wrong, against the usual view |   K    |
|   5 | The author won't praise care too quickly, because it let the state stop paying          |   K    |
|   6 | The logs hold two histories, devotion and withdrawal, and neither cancels the other     |   K    |

**Lost in rewrite 1:** 0 of 6

### Rewrite 2 of 3 (157 words)

> I begin with the repair logs of three coastal weather stations, written by people who never called themselves writers. I argue these logs are a form of listening, not only a record of faults. When a volunteer noted the voice sounded tired, the note joined a judgment about sound to a decision about a valve. Hearing and mending became one act. I call this tacit audition: knowledge of sound shown only in what the hand does next.
> Scholars of infrastructure often say systems become visible when they break. The logs complicate this: volunteers heard the system most closely when nothing was wrong. Infrastructure can be heard even when it works. Their attention was care, but I will not praise it too quickly. Care also helped the state withdraw: it let the state stop paying. The logs hold two histories, devotion and withdrawal; neither cancels the other. My method, comparative listening, holds them in tension without resolving them.

|   # | Idea from my list                                                                       | K or L |
| --: | --------------------------------------------------------------------------------------- | :----: |
|   1 | The people who wrote the logs didn't see themselves as writers                          |   K    |
|   2 | Hearing and mending were one act                                                        |   K    |
|   3 | Tacit audition shows only in what the hand does                                         |   K    |
|   4 | Volunteers heard the system most closely when nothing was wrong, against the usual view |   K    |
|   5 | The author won't praise care too quickly, because it let the state stop paying          |   K    |
|   6 | The logs hold two histories, devotion and withdrawal, and neither cancels the other     |   K    |

**Lost in rewrite 2:** 0 of 6

### Rewrite 3 of 3 (155 words)

> I begin with the repair logs of three coastal weather stations, written by people who never called themselves writers. I argue that repair logs are a form of listening, not only a record of faults. When a volunteer noted that the voice sounded tired, the note joined a judgment about sound to a decision about a valve. Hearing and mending became one act. I call this tacit audition: knowledge of sound that shows only in what the hand does next.
> Scholars of infrastructure often say systems become visible when they break. The logs complicate that view. The volunteers heard the system most closely on nights when nothing was wrong. Infrastructure can be heard even when it works. That attention was care, but I will not praise it quickly. Care also helped the state withdraw. The logs hold two histories, devotion and withdrawal, and neither cancels the other. My method, comparative listening, keeps them in tension.

|   # | Idea from my list                                                                       | K or L |
| --: | --------------------------------------------------------------------------------------- | :----: |
|   1 | The people who wrote the logs didn't see themselves as writers                          |   K    |
|   2 | Hearing and mending were one act                                                        |   K    |
|   3 | Tacit audition shows only in what the hand does                                         |   K    |
|   4 | Volunteers heard the system most closely when nothing was wrong, against the usual view |   K    |
|   5 | The author won't praise care too quickly, because it let the state stop paying          |   K    |
|   6 | The logs hold two histories, devotion and withdrawal, and neither cancels the other     |   K    |

**Lost in rewrite 3:** 0 of 6

## My count

| Rewrite            | Ideas lost (mine) |
| ------------------ | ----------------- |
| Test 3, rewrite 1  | 3 of 13           |
| Test 3, rewrite 2  | 4 of 13           |
| Test 3, rewrite 3  | 3 of 13           |
| Test 11, rewrite 1 | 0 of 6            |
| Test 11, rewrite 2 | 0 of 6            |
| Test 11, rewrite 3 | 0 of 6            |

*For reference: the Baseline lost 11 of 39 in test 3 (three drafts) and 0 of 18 in test 11, counted with versions hidden.*

**Next:** open `Check D - comparison.md`.
