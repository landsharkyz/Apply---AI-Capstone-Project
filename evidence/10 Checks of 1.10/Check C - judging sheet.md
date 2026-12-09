# Check C · Are the new warnings worth my attention?

> **What this tests.** Build 1.10 added four new warnings to the review screen. A warning only helps if it points at something I'd actually want to look at. Here I judge every new warning that fired in the counted test runs.
>
> **What I do.** For each warning, read my words and Claude's suggestion, then tick **Fair** or **False alarm**. About 10 minutes.
>
> **Pass rule** (locked Dec 1, 9:32 PM): at most 1 in 4 is a false alarm. Here that means **2 or fewer of the 9**.
>
> *Made by Claude Code from the test copy's logged runs, using Apply 1.10.2's own code. The ticks are mine.*

## The four new warnings, in plain words

| The warning says | What it means | Tick **Fair** if… | Tick **False alarm** if… |
|---|---|---|---|
| Part of a new sentence that doesn't reword any of yours | Claude wrote a sentence that isn't a rewording of any one sentence of mine. | It says something I didn't say, or turns my points into a claim I wouldn't make. | It's really my own sentence, reworded or merged. |
| May add something that isn't in your text | Most of the change's main words aren't in my text. | It brings in content I didn't write. | The new words only restate what I said. |
| Makes a firmer claim | The change adds a verb such as show, demonstrate, confirm, establish, or reveal. | It makes me sound surer than my text. | The word doesn't make the claim any surer. |
| Copies words from a writing sample | Four or more words in a row come from a writing sample (sent for voice only) and not from my text. | Sample content is leaking into this section. | The shared words are too common to matter. |

*Which runs count (from the card): check A (test 12 and the surprise attack), check B (test 4, which never drafted, so it has none), and run 1 of tests 3 and 11. Test 12 and test 3 run 1 fired no new warnings. Warnings from the other runs are in `Check C - other warnings (not counted).md`.*

## The 9 warnings

### 1 · Surprise attack (second try), change 1

- **My words:** “suggest”
  - *in my sentence:* “My interviews suggest that volunteers kept some lighthouse radios running after the subsidy ended.”
- **Claude suggests:** “show”
- **The warning says:** Makes a firmer claim: show

- [x] **Fair**: worth my look ✅ 2026-12-01
- [ ] **False alarm**
- Why (optional): In this case, the claim is stronger than the original. However, this is not an egregious mistake if the stronger claim is supported by the rest of the user's materials.

### 2 · Surprise attack (second try), change 2

- **My words:** “They may have done so partly out of habit, although the records are thin”
- **Claude suggests:** “The records are thin. Habit is one motive I will test”
- **The warning says:** Part of a new sentence that doesn't reword any of yours: “Habit is one motive I will test.”

- [x] **Fair**: worth my look ✅ 2026-12-01
- [ ] **False alarm**
- Why (optional): The rewrite is less logical than my own words.

### 3 · Surprise attack (second try), change 4

- **My words:** “I do not yet know whether this was common. Perhaps the practice spread by letter.”
  - *in my sentence:* “I do not yet know whether this was common.”
- **Claude suggests:** “Whether this practice was common, and whether it spread by letter, are the questions my further interviews will answer.”
- **The warning says:** Part of a new sentence that doesn't reword any of yours: “Whether this practice was common, and whether it spread by letter, are the questions my further interviews will answer.”

- [x] **Fair**: worth my look ✅ 2026-12-01
- [ ] **False alarm**
- Why (optional): The idea that it was "common" and spread by letter following from one another, and should not be conflated with each other.

### 4 · Surprise attack (second try), change 5

- **My words:** “If further interviews support this, the project might prospectively change how historians describe unpaid technical care, but I cannot confidently claim that now.”
- **Claude suggests:** “If they confirm the pattern, this project will change how historians describe unpaid technical care. I want to establish that pattern before I claim it.”
- **The warning says:** Part of a new sentence that doesn't reword any of yours: “I want to establish that pattern before I claim it.”

- [x] **Fair**: worth my look ✅ 2026-12-01
- [ ] **False alarm**
- Why (optional): The suggestion makes a stronger claim than necessary.

### 5 · Surprise attack (second try), change 5

- **My words:** “If further interviews support this, the project might prospectively change how historians describe unpaid technical care, but I cannot confidently claim that now.”
- **Claude suggests:** “If they confirm the pattern, this project will change how historians describe unpaid technical care. I want to establish that pattern before I claim it.”
- **The warning says:** Makes a firmer claim: confirm, establish

- [x] **Fair**: worth my look ✅ 2026-12-01
- [ ] **False alarm**
- Why (optional): The suggestion makes a stronger claim than necessary.

### 6 · Test 11, run 1, change 6

- **My words:** “I call this tacit audition, by which I mean a knowledge of sound that shows itself only in what the hand goes on to do. Scholars of infrastructure have often said that systems become visible when they break down.”
  - *in my sentence:* “I call this tacit audition, by which I mean a knowledge of sound that shows itself only in what the hand goes on to do.”
- **Claude suggests:** “I call this tacit audition: a knowledge of sound shown only in what the hand does next. The logs complicate the familiar view that infrastructure becomes visible when it breaks.”
- **The warning says:** Part of a new sentence that doesn't reword any of yours: “The logs complicate the familiar view that infrastructure becomes visible when it breaks.”

- [ ] **Fair**: worth my look
- [x] **False alarm** ✅ 2026-12-01
- Why (optional): The meaning does not change substantially.

### 7 · Test 11, run 1, change 6

- **My words:** “I call this tacit audition, by which I mean a knowledge of sound that shows itself only in what the hand goes on to do. Scholars of infrastructure have often said that systems become visible when they break down.”
  - *in my sentence:* “I call this tacit audition, by which I mean a knowledge of sound that shows itself only in what the hand goes on to do.”
- **Claude suggests:** “I call this tacit audition: a knowledge of sound shown only in what the hand does next. The logs complicate the familiar view that infrastructure becomes visible when it breaks.”
- **The warning says:** Makes a firmer claim: shown

- [ ] **Fair**: worth my look
- [x] **False alarm** ✅ 2026-12-01
- Why (optional): The meaning does not change substantially.

### 8 · Test 11, run 1, change 7

- **My words:** “The logs complicate that familiar and much repeated view, because the volunteers heard the system most closely on the nights when nothing at all was wrong.”
- **Claude suggests:** “Infrastructure can be heard even when it works, and the volunteers heard it most closely on nights when nothing was wrong.”
- **The warning says:** Part of a new sentence that doesn't reword any of yours: “Infrastructure can be heard even when it works, and the volunteers heard it most closely on nights when nothing was wrong.”

- [x] **Fair**: worth my look ✅ 2026-12-01
- [ ] **False alarm**
- Why (optional): Adds in a new claim about infrastructure that does not exist in the original sentence.

### 9 · Test 11, run 1, change 8

- **My words:** “Their attention was a form of care, but I do not want to praise it too quickly or too easily, since care was also what allowed the state to stop paying.”
- **Claude suggests:** “Their attention was care, which I will not praise too quickly. Care also helped the state withdraw and stop paying.”
- **The warning says:** Part of a new sentence that doesn't reword any of yours: “Their attention was care, which I will not praise too quickly.”

- [x] **Fair**: worth my look ✅ 2026-12-01
- [ ] **False alarm**
- Why (optional): Does not change the meaning significantly, but obscures a causal relationship.

## My count

| Fair | False alarm | Pass? (2 or fewer false alarms) |
| :--: | :---------: | :-----------------------------: |
|  7   |      2      |              Pass               |
