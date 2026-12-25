# Architecture

**Status:** Unified client accepted. Repository readiness under review. See [hybrid visualization](#application-foundation-and-hybrid-visualization) for current choices.

## Layers

1. **Knowledge:** concept records, categories, examples and relationships.
2. **Management:** product memo, decisions, roadmap and milestone specifications.
3. **Implementation:** Explorer, Composer and 3D studio in one static client. Inspection and broader exports remain pending.

The knowledge layer should remain usable independently of the application's presentation framework. Keep concept meaning separate from the mechanics of a particular preview or renderer.

## Logical boundaries

```text
          Shared concept library
                 |
       +---------+---------+
       |         |         |
    Explore    Inspect    Compose
                             |
                   Domain-specific preview
                             |
                      Prompt / reference
```

This describes intended responsibilities, not separate services or packages. No distributed architecture is necessary for the initial product.

## Initial constraints

- Begin with one controlled image-composition scene and four concept groups.
- Keep the concept format versionable and machine-readable.
- Support human review and reliable asset references.
- Do not assume every category is mutually exclusive or every concept composable.
- Keep automatic artifact understanding, multiple domains and account management out of the first release unless the owner revises scope.

## Decisions still needed

| Area | Decision |
| --- | --- |
| Knowledge storage | Structured Markdown, JSON, YAML or another minimal data format |
| Identity and relationships | ID pattern and relationship vocabulary |
| Content validation | Schema validation and referential-integrity checks |
| UI stack | Browser modules for the foundation. Reassess as more views ship |
| Renderer | Three.js for the first camera study. Select other media per lesson |
| Assets | Naming, attribution and storage strategy |

See [decision log](decision-log.md) for status and rationale. Introduce implementation directories and dependencies when their brick requires them.

## Research-informed knowledge model

Concept identity is independent of domain membership. Multiple domain associations are allowed. Domain-specific application records and typed relationships are candidate structures to investigate, not approved field definitions. Distinct meanings may require distinct identities. Research evidence is separate from the production knowledge layer. See the [01A evidence](../research/findings.md) and the [01B working model](conceptual-model.md), provisionally accepted for [Prototype 01](../experiments/concept-explorer/README.md). Prototype implementation decisions apply only to the experiment.

## Application foundation and hybrid visualization

**Scope** [Unified client](../specs/004-unified-workspace.md), extending the [first application study](../specs/003-application-foundation.md). The owner validated the product direction with the [Explorer and Composer](../experiments/concept-explorer/README.md). The Explorer showed the value of placing comparable references together. Composer could change crops and color quickly, but swapping panels also moved the subject and a glow could cross the face. A fixed scene lets us change one numerical parameter and see the resulting perspective or shadows.

### Current responsibilities

| Responsibility | Current implementation | How it extends |
| --- | --- | --- |
| Workspace | [HTML](../app/index.html) and [shared presentation](../app/src/shared/workspace.css) provide the page, controls and status. Native modules load locally. | Add a page or section for a new domain when it has a lesson. Share visual conventions and navigation. |
| Knowledge | [01B](conceptual-model.md) remains the working model. Camera and light terms use the [camera](../research/evidence/camera.md) and [lighting](../research/evidence/lighting.md) evidence. | Reuse a meaning through domain-specific applications. A representation can illustrate several uses. Category membership imposes no rendering rules. |
| Domain interaction | [Study](../app/src/features/studio/study.js) maps one robot, shot choice, eye-relative elevation and key light settings to controls, descriptions and a camera. State lasts for the page. | Keep parameters, defaults and constraints local. A reasoning exercise can use a decision and alternatives with no camera or graphics dependency. |
| Representation | [Scene](../app/src/features/studio/scene.js) builds the subject, surroundings and lights once. The study schedules a frame on input and resize. | Select the simplest medium per demonstration. Keep engine imports within the domain. Wait for a second actual use before extracting an interface. |
| Curated reference | An Apollo 11 comparison demonstrates cropping. The coastal gallery is explicitly AI-illustrated. | Place a captioned image alongside the demonstration when cleared. Record creator, original link, permission or license, AI status, edits, alt text and the exact claim it illustrates. Distinguish visible cues from documented settings. |

For example, a slider can establish where the virtual light was placed. A bright outline in a photograph supports an observation. To verify the source location, retain a production note or comparable evidence. A reference can teach a concept on its own. It needs no renderer parameters. No reference ingestion pipeline or common storage format is required now.

### Technology comparison

- [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) requires WebGL 2. A perspective camera and a [directional light](https://threejs.org/docs/pages/DirectionalLight.html) provide viewpoint changes and shadows from the same geometry. Costs include GPU support, a library dependency and shadow-map work. Cap pixel density and coalesce input changes into one scheduled draw. Show a message if rendering is unavailable.
- [SVG](https://developer.mozilla.org/en-US/docs/Web/SVG) keeps vector elements individually addressable. The study uses it for the framing symbols and rotating bearing indicator. A small feedback loop with labeled arrows or a symmetry diagram could use the same browser feature. Large collections of changing elements increase DOM work.
- [Canvas 2D](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) fits pixel operations like the Composer's filters or a dense color comparison. The application would own redraw, hit testing and text alternatives. Composer uses a [Canvas preview](../app/src/features/composer/preview.js) separate from the WebGL studio.
- Native HTML remains sufficient for prose, decisions and lists of alternatives. A future domain should load only the tools its representations require.

### Unified client

[main.js](../app/src/main.js) selects one view by URL fragment. Explorer loads first. Composer and the studio load on demand and keep their state during navigation. Vite resolves npm imports and emits static files with relative URLs. Native browser modules and scoped styles cover the three views without a framework, application server or shared state library. The client has no API or database dependency.

[Concept records](../knowledge/concepts/) own the shared names, explanations, uses and links, including each prompt phrase. [knowledge.js](../app/scripts/knowledge.js) checks them and generates the library. [Library](../app/src/shared/library.js) indexes records by permanent ID. Explorer upgrades numeric bookmarks using a frozen lookup and writes strings to the same storage key. [Presentation](../app/src/shared/presentation.js) maps IDs to panels or procedural stills. [Composer options](../app/src/features/composer/options.js) explicitly select eligible IDs and map them to the original renderer codes. A category or prompt phrase alone grants no eligibility. The owner approved the record format in [010](../specs/010-knowledge-growth.md).

The three guided routes use #studio/<id>. Each takes a snapshot of free Studio controls, applies a common full-shot baseline and changes one variable. Returning to free Studio restores the snapshot. The [publication workflow](concept-publication.md) describes the content and review gates.

Explorer passes one selection to Composer. Composer passes a shot and angle to the studio. The [camera](../app/src/features/studio/camera.js) uses a fixed pivot. The scene exposes a separate robot group for horizontal position, depth and yaw. A CSS overlay draws thirds independently. The WebGL view can fail without disabling the gallery or Canvas tools. See [checks and deployment](../app/README.md).

### Repository organization

We use the [ICM Architect](https://github.com/RinDig/icm-architect) approach to route tasks through a short [entry guide](../AGENTS.md). Numbered specifications carry sequence. The roadmap holds status. Research and snapshots retain their original context. The app and knowledge folders have their own instructions. Established READMEs cover the other tasks. Feature folders have no execution order, so they use descriptive names. CI logs retain automated results. Independent verdicts are tied to frozen candidates.

The application package stays in app/. Vite imports one library generated from knowledge/. The shell coordinates features, each feature owns its behavior and styling, and shared code serves multiple views. Only the [static output](../app/README.md#deployment-after-owner-approval) goes to the host. The [asset record](../assets/README.md) remains in the repository.

### Domain registration and representations

[Library](../app/src/shared/library.js) loads the generated library. The [area registry](../knowledge/areas.json) owns route IDs, titles, introductions, categories and planned categories. Each category asks one question. A concept joins a category through a use. It can have one use in each area, and the detail view explains the use of the area it was opened from. An area without concepts is planned. Group and concept IDs are unique across the client. #explore opens the map of all areas, #explore/<area>/<category> opens one part and #explore/saved lists every bookmark. [Search](../app/src/shared/search.js) covers all areas and weighs names, everyday phrases and definitions. On first use the client also loads a [small language model](../app/src/shared/meaning.js) that finds descriptions with different words. It runs on the device. [Presentation](../app/src/shared/presentation.js) assigns tools to an area, so Composer and Studio appear only in image composition. The Apollo comparison remains image-specific. See [009](../specs/009-area-organization.md).

[Gallery](../app/src/shared/gallery-ui.js) selects one primary card image per ID. [Diagrams](../app/src/features/explorer/diagrams.js) combines small modules with two labeled SVG states, text equivalents and shared keyboard controls. The first state doubles as card art. [UI color](../app/src/features/explorer/ui-color.js) owns the gray calculation and file example. [Studio](../app/src/features/studio/study.js) owns the 3D route behavior. [Composer](../app/src/features/composer/options.js) owns the coastal choices. No visualization parameters enter the concept records. The Apollo reference is supplementary.

Static imports keep the small registries inspectable. Domain content is reviewed project text, never raw scraped markup. No site runtime accesses Firecrawl. Both domains ship together. Revisit code splitting or multiple applications per meaning when a measured cost or an actual shared record justifies it.
