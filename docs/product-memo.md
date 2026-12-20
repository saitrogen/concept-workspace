# Product memo: Concept Workspace

**Version:** 0.1 · **Status:** Working proposal · **Date:** 20 December 2026

## Executive summary

AI has lowered the barrier to producing specialized work, but not eliminated the barrier to describing what we want. A person may picture a scene, recognize a desirable interface, or intuit a business problem without knowing the concepts or terminology that would help them communicate it.

We propose an interactive workspace for discovering, understanding and combining the conceptual vocabulary of different disciplines. Users should be able to recognize an idea through an example, learn its name, explore its meaning, and use it to express an intention to another person or an AI.

The initial product will focus on visual creation, beginning with image composition. The longer-term vision spans domains such as game development, UI/UX, engineering, business and reasoning. The first release should establish the usefulness of the interaction, not attempt to catalog human knowledge.

## 1. The problem

Consider someone who wants to generate an image. They can imagine the camera looking up at a character, soft light coming from behind, and a painted landscape. But they may not know terms such as *low-angle shot*, *backlighting* or *watercolor*.

Traditional search and dictionaries assume the user knows something about what to search for. Prompt templates offer words but rarely explain the effect of each one. Reference images communicate intent visually, but a single image may contain several characteristics, only some of which the user wants.

The user needs a way to discover possibilities before knowing their names, and to select the particular characteristics that express their intent.

The same problem occurs outside image generation. A novice developer may recognize a useful interface pattern without knowing that it is an accordion. A business owner may understand that a decision sacrifices another opportunity without knowing the term opportunity cost.

This is a problem of articulation, concept discovery and knowledge accessibility, rather than merely prompt writing.

## 2. Product vision

Make specialized conceptual knowledge accessible through examples and direct interaction, so that people can better understand, communicate and create.

The experience should feel more like exploring a visual workspace and assembling building blocks than reading a textbook or memorizing a glossary.

The product serves two purposes equally:

- **Learning:** Acquire a concept, understand its implications, recognize it again, and transfer that knowledge to other situations.
- **Doing:** Use concepts to specify an intended outcome and communicate it independently or with AI assistance.

AI is a potential execution partner, not a requirement for every interaction.

## 3. Three modes of interaction

All three modes should draw from a shared concept library.

### Explore — discover concepts

A user browses a domain and encounters recognizable examples. Each concept has a name, a short explanation and an illustration. Longer explanations, distinctions and related concepts are available on demand.

Example: browse camera angles and discover low angle, eye level and high angle using illustrations of the same scene.

### Inspect — identify concepts in context

A user examines an annotated artifact (such as a photograph, a game scene or an interface). Selecting a region reveals the concepts expressed there. Global characteristics, such as a scene's camera projection, can also be annotated.

Example: select a character to learn about its stylized 3D modeling; select the environment to discover low-poly geometry; inspect the whole scene to discover its perspective.

Initially, annotated artifacts can be curated manually. Later, AI could offer suggestions for user-provided artifacts, with uncertainty and correction mechanisms. A label inferred from appearance is not necessarily proof of how the artifact was made.

### Compose — express an intention

A user selects compatible concepts and adjusts their values where appropriate. A preview or other suitable representation illustrates the combined effect. The result can be exported as a structured brief, a textual prompt, and, where practical, a visual reference.

Example: select a medium shot, low camera angle, golden-hour light and watercolor rendering, then generate a description of that composition.

Not every domain needs a visual renderer. In business, a combination might produce a decision worksheet or financial scenario; in reasoning, an analysis plan. Not every concept can be freely combined, and some affect each other.

## 4. The first product: Image Composition Explorer

**Target user:** A beginner who uses or wants to use image-generation AI and has limited photography, cinematography or art vocabulary.

**Core journey:**

1. Open the image composition workspace.
2. Explore four concept groups using visual examples.
3. Select and compare attributes without needing to know their names first.
4. Observe a combined preview of the selected composition.
5. Learn the terms, inspect their meanings and adjust selections.
6. Export a prompt and, if the preview is suitable as a reference, export that image.

Start with a controlled subject: a person standing in a simple outdoor scene. Keep the subject and other attributes consistent when illustrating a change. This makes the cause and effect of an individual selection easier to recognize.

| Group | Initial concepts |
| --- | --- |
| Shot size | Close-up, medium shot, full shot, wide shot |
| Camera angle | Low angle, eye level, high angle |
| Lighting | Soft daylight, golden hour, backlighting |
| Rendering style | Photorealism, watercolor, pixel art, low-poly 3D |

The categories are a starting point. Lighting, for example, includes distinct dimensions such as direction, softness, color and time of day. The first gallery can simplify these into named presets, but the underlying design should not assume they are mutually exclusive forever.

The preview need not be photorealistic. Its job is to communicate the effect of the selected attributes. A lightweight interactive scene is one promising approach for camera and lighting; curated examples are more credible for some artistic styles. Test these approaches before committing to a renderer. Clearly distinguish an illustrative approximation from a generated image or verified reference.

**For the first release, do not build:** user accounts, a social gallery, AI-generated content on every selection, automatic analysis of uploaded images, broad domain coverage, a full 3D editor, a marketplace or AI model hosting.

An image generation integration is optional; copyable prompts and reference exports can establish the core value first.

## 5. The knowledge foundation

Treat each concept as a reusable entity rather than a page of prose. A concept can appear in a gallery, an annotated artifact, a composition control and a deep-learning view without duplicating its definition.

A minimal concept record should support:

- Stable identifier, canonical name and aliases.
- Domains and categories.
- One-sentence explanation.
- Visual or interactive examples with captions and provenance.
- Optional deeper explanation and practical use.
- Related concepts, distinctions and prerequisites when relevant.
- Composition behavior, where applicable: selectable, adjustable, conditional, or reference-only.

Example: **Low-angle shot** is a concept in cinematography referring to a camera looking upward at a subject. Its examples belong to the gallery; its camera behavior belongs to the image composer; its distinction from shot size belongs to learning content.

Separate the shared concept data from domain-specific rendering logic. A concept's meaning may remain stable even as its presentation or AI export changes.

Use a simple version-controlled, structured content format initially. Add a database, graph or search system only when the content and interactions justify one. Define relationships progressively; do not attempt a universal ontology before building the first domain.

## 6. Product principles

1. **Recognition before recall.** Make browsing useful even when the user does not know the vocabulary.
2. **Show the difference.** Compare controlled examples rather than unrelated attractive images.
3. **Progressive disclosure.** A name and a meaningful demonstration are the default; detail is available when needed.
4. **Composition with context.** Preserve the relationships, dependencies and limitations of concepts.
5. **Learning through application.** Every selection should teach the user something they can reuse outside the product.
6. **Honest previews.** Do not pretend an approximate illustration predicts the final AI output.
7. **Human agency.** The user chooses what they mean; AI may explain or suggest without silently overriding their intent.
8. **Domain independence, not identical interfaces.** Share the knowledge architecture, but adapt the interaction to the nature of each discipline.

## 7. Build brick by brick

Each stage must produce something usable and demonstrable before we move on. Do not give an AI coding agent the whole long-term vision as its implementation scope.

| Brick | Deliverable | Acceptance condition |
| --- | --- | --- |
| 1. Concept library | Structured records for the 14 initial concepts, with concise definitions and example specifications. | Categories and distinctions are accurate; the same record can support multiple views. |
| 2. Explorer | Visual gallery with category navigation, comparison and expandable concept details. | A novice can identify an unfamiliar term from its examples without searching by name. |
| 3. Composer | Selectable attributes and a live or clearly labeled approximate preview for one controlled scene. | Changing a supported attribute affects the corresponding preview characteristic while other selections remain intact. |
| 4. Export | Copyable description, structured selection export and appropriate preview download. | The export reflects every selected concept, contains no unselected attributes, and can be used outside the app. |
| 5. Validation | Observe several novice users completing real image-direction tasks. | Principal confusion points are documented, preview accuracy checked, and improvement priorities decided. |
| 6. Inspector prototype | A curated annotated scene linked to existing concepts. | Users can discover concepts by selecting relevant regions or whole-scene properties. |
| 7. Second domain | A small UI/UX concept gallery with annotated interface examples. | The same core concept structure supports a different domain without forcing image-composer assumptions on it. |

Bricks 1–5 form the first release candidate. Bricks 6–7 test the broader vision after the central experience demonstrates value.

For each brick, create a short implementation specification that states its objective, user flow, scope, data contract, acceptance tests and exclusions. Ask the coding agent to propose an implementation before building; review the proposal, test the result as a user, and record decisions before authorizing the next brick.

Maintain a product memo, concept schema, prioritized backlog and decision log in the project repository. The memo is the source of product intent; the individual specifications govern implementation. Update the memo deliberately when product decisions change.

## 8. How we know whether it works

The primary hypothesis is that recognition-led discovery helps non-experts express their intentions more accurately and learn reusable terminology.

Test this with five to ten representative beginners. Ask each to describe two comparable desired images: one using their normal method and another using the workspace, alternating the order among participants.

Observe:

- Time to identify relevant concepts and describe the intended image.
- Whether the description preserves the user's actual preferences.
- Whether the user can recognize or explain newly learned concepts in a different example.
- Whether users understand the preview's limitations.
- Whether they would return to the tool for another creative task.

If testing external image generation, use the same model and comparable settings across methods; judge the match to the user's intention, not just the attractiveness of the output. A small test provides directional evidence, not statistical proof.

If the gallery itself is useful but the composer is confusing or expensive to maintain, prioritize discovery and improve composition gradually.

## 9. Unresolved decisions

- How realistic must the preview be to communicate intent reliably?
- Which visual examples remain understandable across different subjects and environments?
- Which concepts should be curated by specialists versus proposed by AI and reviewed?
- Can the same concept model support abstract reasoning and business concepts without losing their contextual meaning?
- Which users have this problem frequently enough to make the tool part of their workflow?

No business model, public launch, technical stack or permanent product name is committed at this stage. “Concept Workspace” is a working title. The proposed first domain, scope and build order are recommendations to validate, not proven market findings.

## Closing statement

The product is not intended to teach everyone everything, or replace specialist expertise. It should give people a better way to discover what they do not yet know how to name, understand what those concepts mean, and use them to communicate and act.

Start by making that experience genuinely useful for one person composing one image. Expand only when the underlying idea works.
