# Brick 01B · Conceptual knowledge model

**Proposed for owner review.** [Worked examples](model-examples.md) · [Competency checks](model-validation.md) · [01A findings](../research/findings.md)

**Recommendation.** Give each reusable meaning one concept. Describe how people use it in each domain. When applying it to a particular case, say what it describes and how we know. A gallery can then teach *watercolor*, a brief can request its appearance, and an inspector can leave the medium unknown.

This proposal distinguishes four things people can refer to independently and three ways to connect them. A statement can carry context and evidence. None of these distinctions requires a particular file, record or storage structure.

## What belongs in the model

| Candidate | Meaning and reason to keep it | Proposed multiplicity |
| --- | --- | --- |
| Concept | One teachable meaning with a working explanation. Names are ways to find it. | One or more names per concept. A name may identify several meanings. A concept in the library has one or more applications. |
| Domain | A practice in which a use makes sense, such as cinematography or education. | A domain can contain zero or more applications and categories. |
| Category | A named browsing group within a domain, such as lighting. | Each group belongs to one domain for this pilot. It groups zero or more applications. Each application may appear in zero or more groups in that domain. |
| Representation | An example or demonstration that conveys knowledge. It can be a planned comparison, existing image, diagram, scenario or sequence. | Each teaching representation illustrates one or more applications. An application can have zero or more representations. A release requirement for examples can be stricter. |
| Domain-specific application | The link between one concept and one domain. It explains local purpose, vocabulary, recognition cues and conditions of use. | One application per distinct concept and domain pair in use. Multiple tasks or conventions can coexist within that link. |
| Semantic relationship | A statement connecting meanings, with a stated reason. | Exactly two concept endpoints per relationship. Each concept can participate in zero or more. Qualify by application when the link holds only in context. |
| Evidence and provenance | A link from a particular statement to its basis. Provenance describes origin, access and limits. | A statement may draw on several sources. One source can support or challenge many statements. Require at least one relevant basis for a sourced or verified claim. Allow none for an explicitly open question. |

Read the diagram from left to right. Repeated names refer to the same things.

```text
Concept ── has a use in ── Application ── belongs to ── Domain
Category ── groups ─────── Application
Representation ── illustrates through scoped statements ── Application
Concept ── semantic relationship ── Concept
Statement ── supported or challenged by ── Evidence
```

The first four candidates can be referenced independently. The last three are associations with explanations. In particular, an application is a **general use**. “Use backlighting for separation in video” can be reused. “The sun is behind this actor” is a **statement about a case**. Creating a new application for every actor would duplicate the general use.

## Identity decisions

1. **Start with the claim a learner can transfer.** Try the same definition in both settings. If it still identifies the right examples and excludes the same counterexamples, reuse it. Opportunity cost survives a move from personal time to business scheduling.
2. **Vary the use before splitting the meaning.** A different example, goal, language, local name or browsing path can stay on the application. Moving a concept or renaming it preserves identity. “Watercolour” is a spelling variant. “Long shot” is only a candidate lookup term for wide shot where guides disagree.
3. **Split when substitution teaches a false conclusion.** Hiding software details and simplifying a depicted figure need different tests. Even within art, separate the readings when recognition of a real subject changes the answer. Keep the authority for each reading visible.
4. **Distinguish a convention from a new meaning.** Two timing windows can describe the same lighting opportunity. Keep both with their scope. If the evidence cannot settle whether meanings coincide, retain the competing descriptions and defer the merge. A common label alone supplies no semantic relationship.

These are editorial tests. The [20 pilot labels](../research/coverage.md) do not establish a count of distinct meanings. The 14 planned release entries remain the boundary. Additional readings in the exercises are comparisons for review. They do not authorize new library entries.

## Statements about cases

A case statement applies **one application** to **one target in context**. A target can be a whole scene, an object, a subject relative to a camera, a source relative to a subject, a pair of colors, a step in a sequence or a decision with alternatives. Name the roles when order matters. One representation can contain many such statements. A brief can express an intention before any representation exists. A definition or a semantic link needs no scene target.

Keep these questions independent.

- **What is asserted?** A request concerns intent. An observation describes visible cues. A claim about production, measurement or an event concerns what actually happened. Resemblance can be requested or observed without asserting use of a medium.
- **How strong is the basis?** Identify the brief, observation, measurement, source passage or editorial inference. Reserve “verified” for the precise proposition checked against suitable evidence. A verified request still says nothing about delivery. Mark tentative readings and explain missing evidence. Silence leaves the answer unknown.
- **Whose convention applies?** Keep the authority, passage, conditions and exceptions with the assertion. Two accounts may differ without either being discarded. A teaching choice must remain identifiable as a choice.

For a source, retain enough to revisit the passage, including author or organization, title, location, access date and excerpt limits. For an example, distinguish a plan from an available artifact. For an available asset, also establish creator, origin, reuse rights and AI status or record what remains unknown. Evidence for a concept never grants rights to its illustration.

## Classification and composition

A category answers “where can I find this?” A facet answers “which characteristic is being described?” A single use can involve several facets. Soft daylight concerns source and shadow quality. Backlighting concerns direction. A preset can name a bundle of choices. These descriptions need no independent catalog of facets or presets yet.

For a proposed combination, compare the target, time, characteristic and convention first. A strict view from above and a strict view from below conflict for the same camera, subject and instant. Different subjects can change the answer. A lesson can also require one framing per comparison panel. That restriction belongs to the lesson. Overlapping framing conventions alone do not justify a prohibition. When evidence is missing, report compatibility as unresolved. A renderer limitation says only what that renderer supports.

## Semantic relationships

Start with two questions editors can answer from the pilot. Require a reason and evidence or a clearly marked interpretation for each link.

| Reading | Direction and reverse | Example and limit |
| --- | --- | --- |
| Can help produce | Directed. Read backward as “can be aided by”. | Size contrast can help establish visual hierarchy in a layout. Hierarchy does not require size contrast or imply it was used. |
| Distinguish from | Symmetric comparison, read either way. Here it means an editorial risk of confusion. | Full shot and wide shot can both show a whole person. The comparison explains the difference. No frequency has been measured. |

Neither relation propagates through a chain. A reverse reading conveys the same statement. Category membership, shared wording, illustration and evidence links have their own meanings. One example combining two concepts demonstrates a possibility under those conditions. It creates no permanent compatibility rule. Defer general taxonomies, prerequisites and numeric confidence scores until a case needs them.

## Alternatives considered

| Alternative | Benefit | Cost exposed by the pilot |
| --- | --- | --- |
| One entry per domain and term | Straightforward editing within one gallery | Repeats opportunity cost across settings and still conflates two art readings. |
| One global entry per spelling with domain notes | Simple lookup and little duplication | A single definition of abstraction gives incompatible answers. |
| One exclusive tree with a choice per branch | Easy to explain for a fixed exercise | Loses combined lighting and photorealistic watercolor. |
| Independent entities for every term, claim, rule, target and source passage | More precise reuse and audit of complex disputes | Requires maintaining identities the pilot does not need. Reconsider if the same disputed statement must be revised across many examples. |

The recommended middle ground asks editors to explain context and justify splits. It cannot automatically reconcile sources or decide a borderline classification.

## Owner decisions before 01C

| Decision | Recommended position | Consequence |
| --- | --- | --- |
| What counts as one concept? | Adopt the transfer test and allow distinct readings under one name. Keep the 14 gallery labels as the review boundary. | Review ambiguous readings before counting production records. Do not silently increase the 14-record commitment. |
| How much structure is justified? | Accept four independently referable things, the three associations above and contextual statements. Keep one application per concept and domain pair. | A new purpose within one domain can share an application. A genuinely different meaning needs separate review. |
| Which rules may a category impose? | Allow several browsing paths. Keep restrictions local to their stated conditions. Start with the two semantic links above. | A shared group alone cannot block a combination. |
| What claims can be presented as facts? | Require evidence for each verified claim, retain disagreements and allow unknowns. Accept text and sequences as teaching examples. | The example can teach a distinction while its asset or production history remains unverified. |

Approval of this proposal and authorization to start 01C remain pending. Storage choices, identifiers, formal constraints, sample records and implementation are outside this review.
