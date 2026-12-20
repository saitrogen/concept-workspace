# Architecture

**Status:** Initial logical architecture; implementation choices not approved.

## Layers

1. **Knowledge:** concept records, categories, examples and relationships.
2. **Management:** product memo, decisions, roadmap and milestone specifications.
3. **Implementation:** future presentation, composition, inspection, exports and validation.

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
- Keep automatic artifact understanding, multiple domains, account management and hosting integrations out of the first release unless the owner revises scope.

## Decisions still needed

| Area | Decision |
| --- | --- |
| Knowledge storage | Structured Markdown, JSON, YAML or another minimal data format |
| Identity and relationships | ID pattern and relationship vocabulary |
| Content validation | Schema validation and referential-integrity checks |
| UI stack | Defer until exploration behavior and data contract are clear |
| Renderer | Experiment with controlled examples and lightweight scene approaches |
| Assets | Naming, attribution and storage strategy |

See [decision log](decision-log.md) for status and rationale. Introduce implementation directories and dependencies when their brick requires them.

## Research-informed knowledge model

Concept identity is independent of domain membership. Multiple domain associations are allowed. Domain-specific application records and typed relationships are candidate structures to investigate, not approved field definitions. Distinct meanings may require distinct identities. Research evidence is separate from the production knowledge layer. See the [01A evidence](../research/findings.md) and the [01B working model](conceptual-model.md), provisionally accepted for [Prototype 01](../experiments/concept-explorer/README.md). Prototype implementation decisions apply only to the experiment.
