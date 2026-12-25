# UI parts, first group

**Status:** Passed independent review on 25 December 2026. The owner has not reviewed it yet. See the [validation register](../docs/validation.md). Requested by the owner on 25 December 2026. Step 3 of [010](010-knowledge-growth.md).

## Objective

A person sees a part of a screen every day and cannot name it. They describe it, find it, and learn how it differs from the part that looks almost the same.

## Scope

Twelve concepts in the UI/UX area. The IDs are fixed.

| Category (id) | Question | Concepts in order |
| --- | --- | --- |
| Overlays (`overlays`) | What opens on top of the page? | `modal-dialog`, `drawer`, `popover`, `tooltip` |
| Navigation (`navigation`) | How do people move between places? | `tabs`, `breadcrumbs`, `pagination` |
| Choices (`choices`) | How do people pick from options? | `switch`, `combobox` |
| Feedback (`feedback`) | How does the screen show what just happened? | `toast`, `skeleton-screen`, `inline-validation` |

Accessible color stays, and comes last. Layout stays planned. The planned category Controls becomes two planned categories, Actions ("What do people press to make something happen?") and Entry ("Where do people type or set a value?"), because the pressure test in 010 showed that one category is too large.

## Acceptance

1. Each concept has one meaning that separates it from its nearest neighbor, 2 to 5 everyday phrases without its own name, a detail, a note with a real exception or limit, and at least one source that was opened and supports the claim. Prefer W3C ARIA Authoring Practices, WCAG, GOV.UK, Apple, Material, Nielsen Norman Group.
2. Each easy confusion has a `confused-with` link in both directions with a reason. At least: modal-dialog and drawer, popover and tooltip, modal-dialog and popover, toast and inline-validation, tabs and breadcrumbs.
3. Each concept has an original SVG diagram with two labeled states. State one shows the part and works as a gallery picture at 212 px wide. State two changes one thing that teaches the idea. The rest of the picture stays fixed.
4. Pictures use one visual family, and no two could be mistaken for each other in the gallery.
5. The 23 earlier concepts, bookmarks, addresses, Composer and Studio behave as before.
6. For 20 new descriptions written by someone who has not read the records, the right concept is first for at least 16.
7. Pages work with a keyboard and at 1440 and 375 px wide, without sideways page scrolling. Development, build and static checks pass.

## Exclusions

No new layout for Explorer. No commit, push of code or deployment. The next area starts only after this passes.
