# Knowledge growth

**Status:** Approved by the owner on 23 December 2026. Steps 1 and 2 passed independent review on revision 58389756. The owner has not reviewed the result yet. It settles the storage question that Brick 01C left open. Follows [009](009-area-organization.md) and applies the [working model](../docs/conceptual-model.md).

## Problem

Today a concept lives inside one category of one area. That works for 23 concepts. It fails when one meaning belongs to two areas, such as contrast or opportunity cost, because the text must be copied. Links say only "related". Drafts have no place to wait.

## Structure

One meaning, one file. An area does not own a concept. It uses it.

```text
knowledge/
  areas.json              areas and their categories, each with one question
  sources.json            one record for each web page or book
  concepts/<id>.json      one meaning, its uses, links and evidence
  candidates/<area>.json  names that wait for research, from step 3
```

```json
{
  "id": "text-contrast",
  "name": "Text contrast",
  "aliases": [],
  "meaning": "How strongly text stands out from its background in relative luminance.",
  "everyday": ["text is hard to read", "letters blend into the background"],
  "uses": [{"area": "ui-ux", "category": "accessible-color", "place": 1, "detail": "...", "note": "..."}],
  "links": [{"type": "confused-with", "to": "use-of-color", "why": "..."}],
  "sources": [{"source": "wcag-22", "cited": "WCAG 2.2, 1.4.3 Contrast (Minimum)", "accessed": "2026-12-21"}],
  "stage": "published"
}
```

## Rules for growth

1. **Reuse before you add.** If the same definition works in a second area, add a use. If it teaches something false there, create a second concept.
2. **One question for each category, about 12 concepts at most.** When a category grows past that, split it with two narrower questions.
3. **Three link types.** `confused-with` explains a difference. `helps` says that one idea can support another. `related` is temporary and holds the 56 present links until someone reviews them.
4. **Principles stay apart from parts.** "Accordion" is a part of a screen. "Choice overload" is a reason. Give reasons their own category in the area.
5. **Five stages.** Candidate, sourced, shown, reviewed, published. The app shows published concepts only. The 14 original concepts still need their sources attached.

## What a computer does and what a person decides

| Step | Tool | Person |
| --- | --- | --- |
| Collect names and sources | Local Firecrawl | Chooses the area and scope |
| Find possible duplicates and suggest a category | Language model on this computer | Decides to merge, split or place |
| Draft the text and everyday phrases | Agent | Checks meaning and sources |
| Make the example | Working demo for interfaces. Codex or Antigravity for pictures, marked as AI-generated | Checks that it teaches the right thing |
| Test records, links and search | Automatic checks | Approves publication |

## Evidence, 23 December 2026

- **Safe move.** A trial converted all 23 concepts to this structure and rebuilt the present catalogs without any difference. Twelve source references became nine source records.
- **Pressure test.** We sorted the 60 parts in the [Component Gallery](https://component.gallery/components/) by hand into the UI/UX questions plus Overlays. Controls received 23, far too many. It splits into actions (3), choices (11) and entry (9). Thirteen parts had no question until we added "How is information shown?" One, visually hidden text, is a technique and has no place here.
- **Sorting help.** all-MiniLM-L6-v2 suggested our category first for 41 of 59 parts. It found the existing part from another name first for 43 of 81 names, and in its first three for 61. This is good enough to assist and too weak to decide alone.
- **Search.** Over 35 descriptions, the right concept came first for 29 with word search, 29 with meaning search and 32 with both combined. Both combined put 34 in the first three. On the ten newest descriptions the combined result was 8, against 5 for words alone. These are small samples, and the blend was not tuned on separate data.
- **Cost.** The model file is about 23 MB, plus a browser runtime of at least 14 MB before compression. Load it only when a person searches, and keep word search as the fallback. Weak matches overlap with real ones, so a cutoff cannot remove every wrong suggestion.

## Order of work

1. Move the present records to this structure. The app must look and behave the same.
2. Add combined search.
3. Fill UI/UX in groups of about 12, starting with parts that people see but cannot name.
4. Fill a small part of Reasoning. It tests concepts that have no obvious picture.
5. Then Game development, Software engineering and Business.

Stop after each step and check: no category above about 12, no duplicate meaning, the right concept first for at least 16 of 20 new descriptions, and no unsourced published concept. Before step 5, watch five beginners use it.

## Acceptance for steps 1 and 2

- The generated library matches the earlier catalogs in every field. Bookmarks, addresses, Composer and Studio behave as before.
- A wrong ID, link, category, source or stage stops the build of the library with a clear message. Stale generated files fail the catalog check.
- Search finds descriptions that share no words with a concept, and shows nothing for clearly unrelated requests.
- The model loads only when a person uses search. No request leaves the site. If the model is missing or fails, word search still works.
- Typing stays responsive, and focus never moves when results improve.

## Known limits

- Search by meaning can show a wrong concept for a request that the library cannot answer. One review saw this for 2 of 10 requests and a later one, with other requests, for 0 of 10. The page calls such results "closest". The owner may accept this or change the acceptance text above.
- Unusual wording is harder. Two reviews put the right concept first for all 40 ordinary descriptions. For unusual ones the results were 6 of 12, 10 of 10, and 11 of 15 in a very short style.
- The search limits were set with 23 concepts. Measure them again after each group of new concepts.
- Some captions in the 3D studio and the photo view are fixed text. Check them after you rename a concept that they use.

## Exclusions

No database until files become slow to edit or load. No automatic publication. No copied text or images from sources.
