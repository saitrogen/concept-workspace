# Concept Workspace

Explore image composition and UI/UX. Compare diagrams, combine image concepts into a prompt and study a shot in 3D. The application runs in the browser.

## Run locally

With Node.js 24 and npm installed, run these commands from the repository root.

```sh
cd app
npm ci
npm run dev
```

Open [Concept Workspace](http://127.0.0.1:4173/). Follow the [application guide](app/README.md) for browser tests, the static build and manual GitHub Pages deployment.

## Where to work

| Task | Start here |
| --- | --- |
| Identify the current milestone and scope | [Roadmap](docs/roadmap.md) and [ordered specifications](specs/) |
| Understand intent and decisions | [Product memo](docs/product-memo.md), [architecture](docs/architecture.md), [decision log](docs/decision-log.md) |
| Work with an agent | [Task routing and approval rules](AGENTS.md) |
| Change a view or renderer | [Frontend source](app/src/) and [regression checks](app/tests/) |
| Review concept content | [Knowledge library](knowledge/README.md) and [publication workflow](docs/concept-publication.md) |
| Verify claims or media | [Research findings](research/findings.md) and [asset record](assets/README.md) |
| Trace earlier work | [Archived experiments](experiments/README.md) |
| Check independent acceptance | [Validation register](docs/validation.md) and [current criteria](specs/008-knowledge-engineering.md) |
| Review automation | [Workspace workflow](.github/workflows/workspace.yml) |
