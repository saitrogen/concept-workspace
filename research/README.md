# Brick 01A — Research brief

Research only; no production schema or implementation.

## Scope

Research the 14 initial concepts listed in the [domain index](../knowledge/domains/image-composition/README.md). Add a small pilot of cross-domain concepts (suggested: contrast, hierarchy, symmetry) and abstract concepts (suggested: opportunity cost, abstraction). These are research probes, not additional release requirements.

## Method

Prefer authoritative domain references, standards, textbooks or primary documentation. Record source title, author or organization, URL or bibliographic reference, access date, and the evidence supporting each claim. Distinguish sourced claims, interpretations and unresolved questions. Do not invent sources or claim to have accessed unavailable material. Record asset provenance and rights; do not copy unlicensed images.

Collect definitions, aliases, classifications, examples, applications by domain, distinctions, candidate relationships and constraints where supported. Use readable research notes; do not impose a permanent schema. Compare examples with controlled attributes where feasible.

## Deliverables

- `evidence/`: source-backed notes for the initial concepts and pilot probes.
- `findings.md`: recurring patterns, exceptions, conflicting definitions, missing evidence and implications for knowledge modeling.
- Coverage summary: each initial concept accounted for, with gaps explicitly marked.

## Acceptance and stop condition

Evidence is traceable, uncertainty is explicit, and cross-domain cases test shared identity versus distinct meanings. Report candidate structures without approving them. Present findings to the owner and stop before 01B. No framework, database or application code.

## Pilot review

Read the [findings](findings.md) and [coverage table](coverage.md) together. The linked evidence remains under review.

## Local Firecrawl

Use the owner's own Firecrawl to read web pages. It runs in Docker at the address in `.env`, in the repository root. That file also holds the token. Git ignores it. Never print, commit or paste the token into an issue, a note or a prompt.

```sh
set -a; . ./.env; set +a
curl -s -X POST "$FIRECRAWL_URL/v2/scrape" -H "Authorization: Bearer $FIRECRAWL_LOCAL_TOKEN" \
  -H 'Content-Type: application/json' -d '{"url":"https://component.gallery/components/","formats":["markdown"]}'
```

- It serves v2 only: scrape, map, crawl and batch scrape. Its web search goes to a cloud service, so use another search tool to find pages.
- `success` can be true for a blocked page. Check `metadata.statusCode` and that the text is not empty. On 25 December 2026, W3C returned 403 and Material returned no text. Use another reader for those.
- If `.env` is lost, copy `FIRECRAWL_LOCAL_TOKEN` from the settings of the container `firecrawl-firecrawl-1`.
