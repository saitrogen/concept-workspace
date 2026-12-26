# Concept Workspace agent guide

A visual dictionary that moves. A person recognizes an idea from a moving picture, takes the exact professional words and gives them to an AI agent. The [mission](docs/mission.md) decides every doubt.

**Simple picture, precise words.** A newcomer must understand the idea from the picture. The words stay professional and are never simplified away, because they are what makes an agent do better work.

## Add or change an entry

Run `npm run road -- next` in app/. It prints the next step and the command for it. `npm run road -- brief <role> <id>` prints everything that the role needs. Read no other guide for this. The [contract of the road](specs/015-road.md) explains the reasons.

## Other work

| Task | Read |
| --- | --- |
| App, tests or website | [App instructions](app/AGENTS.md) |
| Product or architecture | [Architecture](docs/architecture.md), [decisions](docs/decision-log.md) |
| Next areas | [Project board](https://github.com/users/saitrogen/projects/11), [growth rules](specs/010-knowledge-growth.md) |
| Pictures from other people | [Asset record](assets/README.md) |
| Old experiments | [Archive](experiments/README.md), to read only |

`npm run verify` in app/ runs every check. Work is not done until it passes.

## Roles

Each role is a fresh agent. Nobody tests or reviews their own work.

1. **Contract author** writes what must be true, before anything is built.
2. **Builder** builds from the contract.
3. **Tester** writes checks from the contract and never sees the build. Only the tester edits tests.
4. **Judges** see the result without the history. For an entry: a newcomer who sees only the picture and its short line, a worker who gets only the copied words, and a reviewer who tries to prove it wrong. For other work: one reviewer with the contract and the frozen commit.
5. **Coordinator** plans, briefs, joins the work and reports. This is the main session.

A failed review goes back to a builder, then to a new reviewer. No one may override it. When two fixes fail the same check, stop and question the idea behind them. A reviewer looks at real pictures at desktop and phone width. An AI newcomer is not a real beginner, so never report it as one.

Builders, testers and reviewers are Sonnet subagents. Codex (`codex exec`) and Antigravity (`agy`) may give second opinions. Run them in an empty folder with only the material that they need, never with `.env` or private data. Use find-skills when a task needs an ability that you do not have. Local Firecrawl is the backup for research.

## What needs the owner

The owner, Ashiqu, gave these rules on 25 and 26 December 2026. Do not ask for them again.

- **Decide alone:** names, categories, wording, sources, order, tests, fixes and tools. Leave out an entry when a claim stays uncertain, and list it.
- **Show the owner:** a change to the look, and pictures that you do not feel sure about. Show the picture first, before and after side by side if something exists already, and recommend one. Continue with other work while you wait.
- **Commit and push** to the `growth` branch without asking.
- **Always ask before:** a merge to `master`, website deployment, a paid service, a change to the mission, or deletion of a published entry.
- **One area at a time.** Finish it, show one page of pictures, then open the next.
- An issue about something visible holds a picture. Make it with `npm run shots` and look at it first.
- The library is a dictionary, not a course. No quiz, steps or task before the word.
- Pinterest pictures may appear as real examples, with the creator if known and a link. Prefer the embed over a copy. Remove one at once if its creator asks. Our own moving picture stays the main one.

## House rules

- The repository is public. Keep secrets, private data and local paths out of it.
- Use lowercase kebab-case for ordinary files.
- When you write the same instruction a second time, turn it into a check or a script.
- Report failed checks and what you did not check. Update the state of work only with evidence.
- Record a choice with consequences in the [decision log](docs/decision-log.md).
