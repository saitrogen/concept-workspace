# The road: one predictable way to add an entry

**Status:** In use, not accepted, paused. The owner approved it on 26 December 2026 and paused new content the same day. Three independent reviews failed. The first two led to repairs. The third, of 473ec6f, left [two open defects](../docs/validation.md#015-the-road-and-24-uiux-entries-26-december-2026). Acceptance 7 is not complete. Follows [010](010-knowledge-growth.md) and [014](014-moving-entries.md).

## Objective

Agents add correct entries without a person who checks each step. One agent writes the contract. A second builds from it. A third writes checks from the same contract and never sees the build. Fresh agents then judge the result. A script, not a guide, says what comes next and refuses to skip a step.

## Finish condition

A fresh agent that gets only the output of `npm run road -- next` and the briefs can take one entry from contract to published. It asks no question and edits no shared code. We compare its token use with a fresh agent that adds the same entry on revision 35063a1.

## Files for one entry

Each agent writes its own files, so entries can be made at the same time.

| File | Written by | Holds |
| --- | --- | --- |
| `knowledge/contracts/<id>.json` | Contract author | What must be true |
| `knowledge/concepts/<id>.json`, `app/src/scenes/<area>/<id>.js` | Builder | The entry |
| `knowledge/checks/<id>.json` | Tester | How to prove it |
| `knowledge/verdicts/<id>.json` | The script | What fresh judges said, tied to a fingerprint |

The 77 entries from before this specification are listed in `app/tests/legacy-entries.json`, one object with `"<id>": "<area>"` pairs. They need no contract. Every other published entry needs all four files. An entry in that list must stay in its area.

### Contract

```json
{
  "id": "accordion", "name": "Accordion", "area": "ui-ux", "category": "layout", "place": 1,
  "meaning": "One sentence that is true and tells it apart from its neighbors.",
  "shows": "What a person must understand from the moving picture.",
  "moves": "What changes.", "fixed": "What stays the same.",
  "facts": ["300 ms"],
  "confusedWith": ["tabs"],
  "worker": "The job that an AI must do well when it gets only the copied words.",
  "sources": ["https://..."]
}
```

All fields are required and no other field is allowed. Text is plain, as in the records. `facts` and `confusedWith` may be empty lists. `sources` needs at least one https address. `id` matches the file name. The area and category must exist in `areas.json`, or the category must be in that area's `planned` list by its slugged title. Each `confusedWith` names another concept or another contract. If it names a contract whose entry is not published yet, that contract names this one too. Two new entries that name each other can start, pass and be published in any order. Until both are published, the library leaves out the link between them. A published entry with such a link is done: the link appears when the other one is published.

### Checks

```json
{
  "id": "accordion",
  "finds": ["three to six descriptions in a visitor's own words"],
  "newcomer": {"must": ["ideas the newcomer has to state"], "mustNot": ["wrong readings"]},
  "worker": {"must": ["what the AI's result has to do"], "mustNot": ["what it may not do"]}
}
```

`finds` never holds the name or an alias, and never repeats an everyday phrase of the record. Each `must` has one to five items. `mustNot` may be empty.

### Verdicts

`{"id", "fingerprint", "newcomer", "worker", "review": {"verdict": "pass" | "fail", "why"}}`. `newcomer` and `worker` hold the answers as text. The fingerprint covers the contract, the checks, the record and what the scene draws: the resting picture, 61 moments from start to end, the frames and the label, with numbers rounded to one decimal. So a changed helper voids the verdicts only of entries whose picture changes. If the fingerprint changes, every verdict of that entry is void. Two changes to the record do not count: its `stage`, and a `confused-with` link to a concept whose own contract names this entry and that this entry's contract does not name. Every other new link counts.

## Commands

Run in `app/`: `npm run road -- <command>`. Each one can run again without harm. A failure exits with 1 and says which file to fix and how. Nothing asks a question.

| Command | Result |
| --- | --- |
| `next` | One line for each unfinished contract: `<id>  <step>  <command to run>`. It may end with `# <reason>` after a failure. Prints `Nothing to do` when all are done |
| `start <id>` | Creates the record with stage `candidate` from the contract, and a scene to fill in. Never overwrites a file |
| `source <source-id> <publisher> <url>` | Adds one source to `sources.json` in a safe way when several agents write. If the address exists, prints the ID to use |
| `source --remove <source-id>` | Removes a source that no record cites. Refuses if one does |
| `brief <role> <id...>` | Prints everything that the role needs, and only that. Roles: `builder`, `tester`, `newcomer`, `worker`, `reviewer` |
| `check <id>` | Checks this entry in seconds: contract, record, scene, words, links and search. Treats the entry as published for this check |
| `look <id>` | Makes `tmp/look/<id>.png`, one sheet with the resting picture and the four frames, and the open entry at 1440 and 375 px |
| `record <packet> [file]` | Stores the whole reply of one judge, by default `reply.md` in the packet's folder, where the brief tells the judge to save it. The packet says the role, the entries and the fingerprint that each one had. See [judges](#judges) |
| `publish <id>` | Refuses unless every step has passed, or if another entry would bring [unreviewed work](#unreviewed-work) into the library. Then sets the stage and runs the knowledge build |
| `scope <role> <base>` | Fails if the Git changes since `base`, including uncommitted and new files, touch a file that the role may not write |

`next` inspects several entries at the same time, so that 24 unfinished entries take less than a minute. A contract that is not valid, or that shares its name or place with another contract, shows the step `contract` with the file and the reason. The steps, in order: `start`, `build`, `test`, `newcomer`, `worker`, `review`, `publish`. A published entry whose generated files do not hold its present record is at the step `publish`. A step comes from the files alone. No list of states is kept by hand. A failed review goes back to `build` and shows the reason. `build` is finished when `check` passes without the checks file. `test` is finished when the checks file is valid and `check` passes with it. If `finds` fails, the next step is `build`, and the message names the record, because that is the file to fix. The message says how many descriptions failed and which other entries came first. It never prints a description, because the builder must not see the checks. No other command shows the builder what the checks file holds.

`check` also requires that:

- every string in `facts` is in the words to copy,
- every `confusedWith` has a `confused-with` link with a reason in this record, and also a link back from each of those concepts that is published,
- the record's ID, name, area, category, place and meaning match the contract,
- each of `finds` puts this entry first in the combined search, for at least two of three (rounded up),
- the name and aliases do not appear in the drawn text, also when it is split by tags or written without spaces, in a frame caption or in the glance line.

### Unreviewed work

The library is built from every record with the stage `published`, so publishing one entry can carry a change in another. An entry with a contract is *unreviewed* if its record has the stage `published` and its present fingerprint has no complete set of verdicts with a passed review. It does not matter if someone changed a published entry or set the stage by hand.

- `publish <id>` refuses while another entry is unreviewed. It writes nothing, names each such entry with its record file, and gives the command of its next step. When all of them have passed their judges, `publish` works for each in any order.
- `npm run check:catalog`, and so `npm test` and CI, fails for each unreviewed entry and names it. `npm run verify` does too.
- The other commands still work while an entry is unreviewed, so that it can be repaired. `next` shows its step.

An uncited source is a warning for every command of the road and for the knowledge build. Only `check:catalog` and `verify` fail for it, and they name the source and the command to remove it. It never changes the step of an entry.

### Who may see and write what

| Role | Gets | May write |
| --- | --- | --- |
| Contract author | Sources, `areas.json`, names and meanings of present entries | `knowledge/contracts/`, `knowledge/areas.json` |
| Builder | Contract, record and scene rules, one good example | `knowledge/concepts/`, `knowledge/sources.json`, `app/src/scenes/<area>/`, generated files |
| Tester | Contract, checks rules. Never the record or the scene | `knowledge/checks/`, `app/tests/` |
| Newcomer | A folder with numbered pictures and their glance lines. No name, ID or meaning | Only `reply.md` in its folder |
| Worker | A folder with numbered copied words. No name of the project | Only `reply.md` in its folder |
| Reviewer | Contract, checks, answers, pictures, record and sources | Only `reply.md` in its folder |

The builder and tester briefs take one ID. The other three take several. `brief newcomer` and `brief worker` make the folder in `road-packets/` in the temporary folder of the operating system. It must be outside the repository, because tools show an agent the guides of the repository that it reads in. The printed brief gives the absolute path of the folder and never the IDs or the repository. A separate file in the repository, `tmp/packets/<folder name>.key.json`, holds the role and, for each number, the ID and the fingerprint. The script prints the name of the packet and the command to store the reply on stderr, so the brief on stdout stays blind.

### Judges

- `brief reviewer <id...>` makes a packet key in the same way. It numbers the entries too, because one reviewer may take up to four.
- Each judge has a folder in `road-packets/`, also a reviewer. A judge replies with one section for each number, headed `Item N`. In a review, the first line of each section after the heading is `PASS` or `FAIL`. With one entry the heading may be missing.
- Meaning, aliases, detail, note, evidence and links state facts, and each needs a source. The words are a request to an AI. A size, a time or a behavior in them may be a design choice without a source, but never false, harmful, called a standard or against a source.
- The newcomer check is about the one idea of the concept, not about every detail. The newcomer answers open questions, so a detail that is not mentioned is no failure if the picture shows it plainly. A wrong idea, or a guess about the main idea, is a failure.
- The builder brief shows the last failed review until a new judge answers, also when the contract was corrected because of it.
- The builder sees the reason of a failed review. So the reviewer brief tells the reviewer not to quote or describe the checks in it.
- `record <packet> [file]` splits the reply and stores each section for its entry. It stores nothing at all if a section is missing, empty or not expected, or if a review has no `PASS` or `FAIL`, or if a `FAIL` has no reason.
- An entry that changed since the packet was made is refused and named. The others are stored.
- An answer for an entry that is past that step is refused, so a published entry keeps its review. An answer can be replaced only after the entry changed.

## Other repairs

1. `npm run verify` runs every check that the release needs and prints one result. It runs parts at the same time where they do not depend on each other. The catalog check runs once.
2. No test holds a typed total of entries, scenes or areas. A test gets expected entries from `legacy-entries.json` and `knowledge/contracts/`, never from the generated library alone. Adding a valid entry changes no test file.
3. `npm run shots` draws every card before the picture, and saves in the `tmp/` folder of the repository.
4. [AGENTS.md](../AGENTS.md) gets short and points to the commands.
5. A search for the exact name of an entry puts that entry first, also when an everyday phrase of another entry holds that name.

## Acceptance

1. A newly added entry needs no edit in `app/tests`, `app/scripts` or another shared file, apart from `sources.json`, the reverse links, a planned category that `publish` moves in `areas.json`, and generated files.
2. Each command does what the table says, twice in a row, and also when it fails.
3. `publish` refuses when a file is missing, a verdict is a fail, or a file changed after the verdict. A `publish` that is killed at any moment leaves an entry that is either fully published or still shown by `next`, and running it again repairs it. A source that nobody cites yet never blocks the check, the step or the publishing of any entry. Unreviewed work in one entry never gets into the library through another.
4. The newcomer packet holds no name, ID, alias or meaning in file names or text. The glance line is its only text from the record. The worker packet holds only the copied words, which contain the professional name on purpose.
5. Two `source` commands at the same time both survive.
6. The app looks and works as before. All earlier checks still guard the same behavior.
7. The finish condition holds, with the token numbers written in the [validation register](../docs/validation.md).

## Exclusions

No change to the look of the app. No merge and no website deployment. No new dependency.
