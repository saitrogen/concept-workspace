# Concept Workspace agent guide

Read the [mission](docs/mission.md) first. Work on one authorized milestone. Read the [roadmap](docs/roadmap.md), the relevant [specification](specs/) and the local instructions for that task. Load only the context needed for the change.

## Routes

| Task | Read | Output and check |
| --- | --- | --- |
| Product or architecture | [Memo](docs/product-memo.md), [architecture](docs/architecture.md), [decisions](docs/decision-log.md) | Update the relevant docs and link decisions to the scope. Check relative links. |
| Plan a milestone | [Roadmap](docs/roadmap.md), [specs](specs/) | Number specifications in execution order. Include status, dependencies, scope, acceptance and exclusions. Confirm authority before advancing. |
| Frontend, testing or Pages | [App instructions](app/AGENTS.md) | Change app or workflow files. Run development and static checks. |
| Concepts and terminology | [Knowledge instructions](knowledge/AGENTS.md), [glossary](docs/glossary.md) | Edit the concept record and run `npm run knowledge` in app/. Check evidence and affected views. |
| Research | [Research brief](research/README.md) | Trace claims to sources, flag gaps and check coverage. Preserve original evidence. |
| Media | [Asset record](assets/README.md) | Keep attribution, rights, AI status and edits with the record. Verify the built files. |
| Historical investigation | [Archive](experiments/README.md) | Read snapshots only. Implement current changes in app/. |

## How the owner wants work to run

These are standing rules from Ashiqu, 25 December 2026. Do not ask for them again.

**Main goal:** a visitor recognizes a concept by seeing it work, and leaves with the words. They copy those words, or take a screenshot, give it to an agent, ChatGPT or Claude, and shape their own prompt from there. Judge each concept, picture and page by this. Show behavior with motion where the idea moves or changes.

**It is a dictionary, not a course.** A quick visual dictionary whose entries move and change, because that gives more context than a still picture. A visitor looks, spots it, takes the word and goes. No quiz, steps, lesson or task before the word. Controls are optional extras.

1. **Coordinate and delegate.** The main session plans, briefs, integrates and reports. Sonnet subagents do the research, building, testing and validation. In Claude Code they fill the Astra, Terra and Sol roles below, each in its own fresh context.
2. **One area at a time.** Fill an area until it passes independent review. Only then open the next area. Prefer areas where sources are strong and an example can be drawn in code. No image generation is available, so use SVG, HTML, Canvas or Three.js.
3. **Plan in GitHub.** Track work in the [Concept Workspace project](https://github.com/users/saitrogen/projects/11) and in issues. Let GitHub Actions run the checks.
4. **Show, then ask.** When you need the owner's taste, show the picture first. For a change to something that exists, show before and after side by side. For a simple suggestion, show only the suggestion. Recommend one option.
5. **UI issues carry images.** An issue about anything visible must hold a before and after picture, or one picture if there is no earlier state. Make them with `npm run shots` in app/ and add them with `gh issue create --attach`. Look at each picture first.
6. **Use the other AI tools.** Codex (`codex exec`) and Antigravity (`agy`) are allowed for tests, second opinions and pictures. Run them in an empty folder with only the material that they need. Never give them `.env` or private data. Use the pinref skill to collect visual references for image, film and style entries. Save them in tmp/references/. They show us what people recognize. The owner allows Pinterest pictures as "real examples" in the product (25 December 2026). Show each one with the creator if known, and a link to the pin or the original page. Prefer the Pinterest embed over a copy of the file in this repository. Keep our own moving picture as the main one. Remove a picture at once if its creator asks.
7. **Find a skill** with find-skills when a task needs an ability that you do not have.

The repository is public. Issues and issue pictures are approved. Commits and pushes of code or content, merges and deployment still need the owner's word each time.

## Authority

- Follow the owner's latest instruction. The memo sets intent, the decision log records choices and the active specification defines scope. Flag material conflicts. Proposals do not authorize work.
- Before implementation, outline the plan, affected files and decisions needing approval. Preserve unrelated work and keep changes focused. No commit, push, publication, deployment or paid service without explicit authorization.
- Use lowercase kebab-case for ordinary files. Keep conventional tool filenames. Link to authoritative material. Record consequential changes with status, rationale and consequences.
- Report checks, gaps and limitations. Update milestone state only with evidence. Stop at the review gate. Brick 01C and production schema approval require separate owner decisions.

## Permanent independent acceptance

Ashiqu owns product direction, consequential scope and meaning, uncertain claims, rights decisions and public release. Astra implements research, architecture, integration and corrections. Sol independently validates each completed batch against the original request and acceptance criteria. If Sol is unavailable, disclose the substitute and use a fresh independent context. See [current gates](specs/008-knowledge-engineering.md).

1. Write criteria before implementation. Freeze the candidate by commit or reproducible source snapshot. Give a fresh validator only the original requirements, criteria, relevant sources and deliverable. Never fork the implementer's session or include its reasoning, self-review or test claims. Keep reports separate from the blind packet.
2. Validator must leave implementation unchanged. Derive independent black-box, educational and regression checks. Inspect code when needed. Record revision, environment, observations, gaps and PASS, FAIL or BLOCKED. Implementation tests alone cannot confer acceptance.
3. For FAIL report reproduction, observed and expected behavior and impact. Astra corrects and resubmits for independent review until PASS. No override. Stop on BLOCKED if review is impossible. Escalate repeated structural failures or conflicting requirements to Ashiqu. Proceed only after PASS. Public distribution always needs separate approval.

### Separate testing and visual acceptance

Astra implements and corrects defects. A separate tester in a fresh session owns test design, test code, execution and defect reproduction. The tester may edit tests only. The tester cannot grant acceptance. Astra may build a candidate, but must not act as its tester or validator. Keep test results and implementer commentary out of Sol's context until its verdict.

Sol must also visually inspect actual rendered pages and comparison states on desktop and phone widths. Use screenshots or a live browser. Check readability, clipping, meaningful visual differences and misleading changes to fixed elements. Record views, widths and visual observations. DOM assertions, source inspection and pixel counts alone cannot pass this gate. Report BLOCKED if visual inspection is impossible.
