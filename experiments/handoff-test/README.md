# Handoff test

Does an AI build the right thing when it gets only our words? Give each text to a fresh model in an empty folder, save each answer as a `.txt` file in one folder, then run `node measure-overshoot.mjs <folder>`. It opens each answer offline and measures the movement.

## Overshoot, 25 December 2026

Two models, through Codex CLI 0.178.0 (ChatGPT account) and Antigravity CLI 1.6.4, each with its default model. Two tries for each text. Target: passes the end once by about 10% and settles in about 400 ms.

| Text | Passes the end by | Movements across the end line | Settled after | No overshoot under reduced motion |
| --- | --- | --- | --- | --- |
| [a](a.txt): "nice bouncy way" | 5.3 to 16.4% | 3 or 4 | 672 to 868 ms | 4 of 4 |
| [b](b.txt): one sentence with the term and numbers | 10.0 to 10.1% | 1 | 362 to 393 ms | 1 of 4 |
| [c](c.txt): full block | 9.8 to 10.1% | 1 | 363 to 393 ms | 4 of 4 |

**Decision:** Copy gives two or three short sentences: the term, its other name, real numbers and the reduced-motion rule.

**Limits:** one concept and twelve answers. "Bouncy" is a fair beginner word, but it asks for something less exact, so a different result is not a mistake by the model. The test does not separate the effect of the term from the effect of the numbers.

## Six more entries, 25 December 2026

Same two models, one try each, with the words and screenshots of the [sample page](../concept-page/README.md).

- **Screenshot only** (overshoot, default effect, dolly zoom): 6 of 6 named it, described the steps, told it from its neighbors and wrote a usable request. The screenshot holds the name and the words, so this tests reading and not guessing. Antigravity mostly repeated our request, and ChatGPT wrote its own.
- **Words only**, measured with [measure-moves.mjs](measure-moves.mjs) (bounce, spring, stagger): 5 of 6 correct. Bounce hopped back 25, 6 and 1.9% (asked 25, 6 and 2%) and never passed the line. Spring passed by 36.6% (asked 37%). Antigravity's stagger started items 117 ms apart (asked 120).
- **The miss:** ChatGPT's stagger set the right delays, but a stronger rule in its own CSS cancelled them, so all items started together. The request was clear. The code was wrong.

## Ten random entries from the merged app, 25 December 2026

Two entries from each area, picked by a seeded random choice: Shared element transition, Bounce, Pull-out, Dolly zoom, Goal gradient, Isolation effect, Toast, Pagination, Photorealism and Low angle. Same two tools, one try each. The coordinator judged the answers by reading them.

| What the AI got | Understood | Notes |
| --- | --- | --- |
| Bare picture, name hidden | 20 of 20 | The first guess was our name, or for Pull-out our other name, dolly out |
| Words alone | 20 of 20 | Each answer repeated the right result and limits. The AI described its plan and did not build it |
| Screenshot of the open entry | 19 of 20 | For Photorealism, ChatGPT described our page and not the style |

**Wording corrected after the test:** Pull-out said "slow" for 6 metres in 3 seconds. Bounce did not say what to show under reduced motion. Pagination had an unclear last sentence. Photorealism spoke of skin on a lighthouse. Low angle mentioned a ceiling outdoors.

**Limits:** the choice of area names in the question helps the picture guess. An AI that knows these terms is not a beginner. The corrected sentences were not tested again.

Not tested: dolly zoom in a video tool.
