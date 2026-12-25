# Editing shared knowledge

Check the [file guide](README.md), source notes and [working model](../docs/conceptual-model.md) before editing a record. Run `npm run knowledge` in app/ after each edit.

- Put each concept in the one category whose question it answers. Give each category a plain question that works without specialist terms. Add an area or a planned category in the [registry](areas.json). Planned entries hold no concepts.
- Give each concept two to five everyday phrases that a person might use before learning its name. Search uses them. Say what the idea is, never what it is not. They describe what someone notices and make no sourced claim.
- Give each concept words to copy: one to three natural sentences that an AI can act on without more context. Name the term and one other name if a source has it. Use the same numbers as the picture. For moving interface parts, say what happens under reduced motion. For behavior, ask about the person's own work and end with an honest limit. For a trick, ask to find and remove it.
- Keep one file for each meaning. If the same definition works in another area, add a use. If it teaches something false there, create a second concept.
- Keep a category at 12 concepts or fewer. Split it with two narrower questions.
- Link with `confused-with` or `helps` and give a reason. `related` marks an older link that nobody has reviewed.
- Set the stage to candidate, sourced, shown, reviewed or published. The client shows published records only. Every record after candidate needs a citation or an evidence note.
- Use plain text. Keep prompt wording compatible with the Composer sentence and distinguish visible cues from verified facts.
- Keep stable concept IDs when editing titles or reordering. Never reuse IDs or reorder the legacy bookmark table. Link by ID. Follow the [publication checklist](../docs/concept-publication.md) for sources, attributes, media and eligibility.
- Verify related targets, comparison sheets and prompt language. Have a separate tester run the [application checks](../app/README.md#checks-and-static-build). Review affected cards and previews together.
- Keep evidence, archived copies and production approval separate. The owner approved this storage format in [010](../specs/010-knowledge-growth.md). Public release still needs separate approval.
