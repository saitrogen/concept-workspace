# Knowledge library

One meaning, one file. An area does not own a concept. It uses it.

| File | Holds |
| --- | --- |
| [areas.json](areas.json) | Every area, its introduction, its categories and its planned categories |
| [concepts/](concepts/) | One record for each meaning, with everyday phrases, uses, links, citations and stage |
| [sources.json](sources.json) | One record for each web page or book. A concept cites a part of it |

Each area follows one path: area, category, concept. A category asks one plain question about the subject. Never name a category after a tool, a lesson or a use.

After an edit, run `npm run knowledge` in app/. It checks every record, writes the [library](../app/src/generated/library.json) that the client loads and updates the search vectors. The first run downloads the search model, about 24 MB. Never edit the generated files.

### Add a concept

Copy [ease-out.json](concepts/ease-out.json). The check names any field that is missing, unknown or wrong. Text cannot hold markup or straight double quotes.

| Field | Content |
| --- | --- |
| id, name, aliases, meaning | The file name, the term, other names and one sentence |
| glance | One plain line for the card, at most 60 characters. Without it, the card shows the meaning |
| words | What a visitor copies: text with {slots}, and choices with 2 to 5 options for each slot. Put the last option in [brackets], so a person can fill in their own |
| everyday | Two to five phrases that a person might say |
| uses | One for each area, with area, category, place, detail and note. Attributes are optional. Composer choices also need a phrase |
| links | type, to and why. Only `related` links need no reason. A link shows on this concept only, so add it to the other one too when useful |
| sources | source (an ID from sources.json), cited (the part), accessed (a date) and url when the part has its own address |
| evidence | For a behavior entry, a few plain words on how solid it is, at most 120 characters. The path of a research note also works, when there is no source |
| stage | candidate, sourced, shown, reviewed or published |

Add a moving picture as `app/src/scenes/<area>/<id>.js`. The [moving entries contract](../specs/014-moving-entries.md) describes the file. No list needs an edit. Without a picture, the card shows the first everyday phrase.

- **New source:** add id, publisher and url to sources.json.
- **Planned category:** when its first concept is ready, move it from planned to categories and give it an id.
- **IDs are permanent.** Addresses, saved concepts, pictures, Composer and the 3D studio use them. Change a title or name instead.
- **Concepts used by Composer or the 3D studio** must stay published. The check names any ID or concept that the app still needs.

See the [editing rules](AGENTS.md), the [growth rules](../specs/010-knowledge-growth.md), the [image composition notes](domains/image-composition/README.md) and the [UI/UX evidence](../research/ui-color.md). Follow the [publication checklist](../docs/concept-publication.md).
