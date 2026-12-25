# How other sources divide each area

Accessed 23 December 2026 with the local Firecrawl. This note tests the draft categories in the [area registry](../knowledge/areas.json). It approves no concept. Only headings and short facts are recorded. Check reuse rights before using any text or image.

## Findings

| Area | What the source shows | Effect on our draft (our interpretation) |
| --- | --- | --- |
| UI/UX | Apple groups components as content, layout and organization, menus and actions, navigation and search, presentation, selection and input, status, and system experiences. [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/components) | Layout, Navigation, Controls and Feedback all have a match. **Gap:** nothing covers dialogs, drawers and tooltips that open over the page. |
| UI/UX | The Component Gallery lists 60 components, such as accordion, drawer, dropdown menu, toast and skeleton. [Component Gallery](https://component.gallery/components/) | A strong list of candidate names for people who can only describe the thing. |
| UI/UX | Nielsen Norman Group lists ten broad heuristics, such as visibility of system status. [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/) Laws of UX lists effects such as proximity and choice overload. [Laws of UX](https://lawsofux.com/) | These are principles, not parts of a screen. Do not mix them with components in one category. |
| Game development | The MDA framework separates mechanics, dynamics and aesthetics, where aesthetics means the emotional response. [Wikipedia](https://en.wikipedia.org/wiki/MDA_framework), which marks the article as needing more citations | Mechanics matches. **Gap:** no question asks what the player should feel. Read the original MDA paper before relying on this. |
| Game development | Game UI Database sorts screens by purpose, such as character select, inventory and objectives. [Game UI Database](https://www.gameuidatabase.com/) | Game screens may need their own category, or a link to UI/UX. |
| Software engineering | SWEBOK version 4 has 18 knowledge areas, including requirements, architecture, testing, operations and security. [Wikipedia](https://en.wikipedia.org/wiki/Software_Engineering_Body_of_Knowledge) | Our four questions describe a running system only. **Gaps:** testing and security. |
| Software engineering | Refactoring.Guru groups patterns as creational, structural and behavioral. [Catalog](https://refactoring.guru/design-patterns/catalog) | Useful sources inside Structure. The group names are specialist terms, so they are poor category questions. |
| Reasoning | Untools uses systems thinking, decision making, problem solving and communication. [Untools](https://untools.co/) | **Gap:** we have no question about making a decision. Business trade-offs overlaps with it. Decide one home for each concept. |
| Business and Reasoning | Farnam Street groups about 100 mental models by the discipline they come from, such as economics and human judgment. [Farnam Street](https://fs.blog/mental-models/) | Good candidates for Bias. Its grouping shows origin, not the question a beginner has. |
| Image composition | StudioBinder's guide covers shot size, angle, framing, focal length and movement. [StudioBinder](https://www.studiobinder.com/blog/ultimate-guide-to-camera-shots/) | Shot size, Camera angle, Arrangement and Focus match. Camera movement belongs to video, outside this area. |

## Proposal for the owner

1. UI/UX: add **Overlays**, "What opens on top of the page?"
2. Game development: add **Emotion**, "What should the player feel?"
3. Software engineering: add **Testing**, "How do you know it works?" and **Security**, "Who is allowed to do what?"
4. Reasoning: add **Decisions**, "How do you choose?" Keep **Trade-offs** in Business for money and time.
5. Fill UI/UX first. It has the clearest sources and only two concepts today.

## Limits

ARIA Authoring Practices returned status 403. Material Design and Game Programming Patterns opened but returned no text. Pricing, Customers and Money in Business have no checked source yet. Two rows use Wikipedia and need a primary source. Mobbin, ShotDeck and Data Viz Project are online, but their categories were not compared.
