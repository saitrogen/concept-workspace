# Concept Workspace

A visual and interactive workspace for discovering, understanding and composing domain-specific concepts, especially when the user does not already know their terminology.

**Current milestone** — [Prototype 02 · Concept Composer](specs/002-prototype-composer.md) awaits visual feedback. The 01B model is provisionally accepted. Production schema work remains paused.

## Start here

1. Read the [product memo](docs/product-memo.md) for the vision and first release scope.
2. Read [AGENTS.md](AGENTS.md) before assigning tasks to coding agents.
3. Use the [roadmap](docs/roadmap.md) to identify the active brick.
4. Review the [Brick 01 specification](specs/001-concept-library.md) and follow the research-first sequence.
5. Record decisions in the [decision log](docs/decision-log.md).

## Repository map

| Path | Responsibility |
| --- | --- |
| docs/ | Product decisions, glossary, roadmap, architecture |
| specs/ | Bounded implementation specifications and acceptance criteria |
| research/ | Pilot evidence and research findings |
| knowledge/ | Shared concept data and domain organization |
| assets/ | Visual examples and supporting media, with provenance |
| experiments/ | Isolated feasibility tests, not production code |

See [architecture](docs/architecture.md) for boundaries and [knowledge](knowledge/README.md) for content organization.

## Start version control

From the extracted project directory, run:

```sh
git init -b main
git add .
git commit -m "Initialize Concept Workspace foundation"
```

If Git asks for author details, configure your own Git identity first. Optionally create a private remote repository and connect it using its actual URL. No remote or credentials are bundled in this archive.

## Current review

Open the [Composer](http://127.0.0.1:4173/composer/) or [local gallery](http://127.0.0.1:4173/) or follow the [restart instructions](experiments/concept-explorer/README.md). See the [working model](docs/conceptual-model.md), [examples](docs/model-examples.md) and [competency checks](docs/model-validation.md) for context.
