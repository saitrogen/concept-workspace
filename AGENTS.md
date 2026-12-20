# Concept Workspace agent guide

Work on one authorized milestone. Read the [roadmap](docs/roadmap.md), the relevant [specification](specs/) and the local instructions for that task. Load only the context needed for the change.

## Routes

| Task | Read | Output and check |
| --- | --- | --- |
| Product or architecture | [Memo](docs/product-memo.md), [architecture](docs/architecture.md), [decisions](docs/decision-log.md) | Update the relevant docs and link decisions to the scope. Check relative links. |
| Plan a milestone | [Roadmap](docs/roadmap.md), [specs](specs/) | Number specifications in execution order. Include status, dependencies, scope, acceptance and exclusions. Confirm authority before advancing. |
| Frontend, testing or Pages | [App instructions](app/AGENTS.md) | Change app or workflow files. Run development and static checks. |
| Concepts and terminology | [Knowledge instructions](knowledge/AGENTS.md), [glossary](docs/glossary.md) | Edit the single active catalog. Check evidence and affected views. |
| Research | [Research brief](research/README.md) | Trace claims to sources, flag gaps and check coverage. Preserve original evidence. |
| Media | [Asset record](assets/README.md) | Keep attribution, rights, AI status and edits with the record. Verify the built files. |
| Historical investigation | [Archive](experiments/README.md) | Read snapshots only. Implement current changes in app/. |

## Authority

- Follow the owner's latest instruction. The memo sets intent, the decision log records choices and the active specification defines scope. Flag material conflicts. Proposals do not authorize work.
- Before implementation, outline the plan, affected files and decisions needing approval. Preserve unrelated work and keep changes focused. No commit, push, publication, deployment or paid service without explicit authorization.
- Use lowercase kebab-case for ordinary files. Keep conventional tool filenames. Link to authoritative material. Record consequential changes with status, rationale and consequences.
- Report checks, gaps and limitations. Update milestone state only with evidence. Stop at the review gate. Brick 01C and production schema approval require separate owner decisions.
