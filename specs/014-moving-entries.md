# Moving entries for every area

**Status:** Passed [independent review](../docs/validation.md#014-moving-entries-25-december-2026) on 25 December 2026. Waiting for the owner's review. The owner asked to build out the [mission](../docs/mission.md). Follows the sample in [013](013-concept-page-sample.md), which passed the [handoff test](../experiments/handoff-test/README.md).

## Objective

The app becomes the moving dictionary. Each entry moves, has words to copy, and explains itself in one screenshot.

## Areas in this round

| Area (id) | Categories (id: question) | Entries |
| --- | --- | --- |
| Motion (`motion`) | Easing (`easing`: How does it start and stop?), Transitions (`transitions`: How does one thing become another?), Character (`character`: What makes it feel alive?), Scroll (`scroll`: What moves while you scroll?) | 16 |
| Film (`film`) | Camera moves (`camera-moves`: How does the camera move?), Lens (`lens`: What does the lens do?) | 12 |
| Behavior (`behavior`) | Choices people make (`deciding`: What tips a choice?), Attention (`attention`: What do people notice?), Motivation (`motivation`: What keeps people going?), Tricks (`tricks`: What pushes people unfairly?), Thinking traps (`thinking-traps`: What leads to a wrong conclusion?) | 14 |
| UI/UX (`ui-ux`) | as today | 14 present entries, now moving |

Image composition gains words to copy. After the first review, seven of its entries also got a moving picture, and its 14 photos got a small mark that points at the idea ([marks.js](../app/src/features/explorer/marks.js)).

## The contract

**Scene**, one file for each entry, `<id>.js`. The default export has:

- `end`: length in ms, 6000 at most. Aim for 1000 to 3500.
- `draw(t)`: SVG markup inside viewBox 0 0 400 250. It is a pure function of time. `draw(null)` is the resting picture, which must explain the idea alone.
- `frames`: four `[ms, caption]` pairs. A caption has at most four words.
- `label`: one sentence for people who cannot see it.

**Record**: the present format plus `glance` (one line, at most 60 characters), `words` (`text` with `{name}` slots, and `choices` with 2 to 5 options for each slot, the last one in [brackets]) and, for behavior, `evidence` (a few plain words on how solid it is).

**Words**: one to three natural sentences. The term, one other name, real numbers that match the scene, and the reduced-motion rule for moving interface parts. For film, one full description of the shot. For behavior, a request about the person's own work that ends in an honest limit. For tricks, words to find and remove them.

## Acceptance

1. A person can tell what the entry means from the moving picture and the glance line in a few seconds.
2. The resting picture works alone at 230 px. No two are easy to mix up, except where the difference is the lesson.
3. Text, scene and frames agree in numbers. Sources were opened.
4. Motion plays once in view and again on hover, focus or tap. Nothing loops. One control stops it. Reduced motion shows the resting picture.
5. An open entry fits in one screenshot at 1440 by 900. Phone at 375 px reads well.
6. In a handoff test with two outside models, at least 9 of 10 sampled entries are understood from the words alone and from the screenshot alone.
7. All earlier entries, addresses, bookmarks, Composer and Studio still work. Search finds the right entry first for at least 16 of 20 new descriptions.

## Exclusions

No commit, push of code or deployment without the owner's word.
