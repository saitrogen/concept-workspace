# Showing: how sites make an idea clear in a few seconds

Looked at on 25 December 2026 in Chrome at 1440x900, some pages at 390x844 and with reduced motion on. "Seen" means seen in a screenshot or measured in the page. "Advice" is our judgement and is not tested on visitors. Local pictures are in `tmp/references/showing/`. Start with `best.png`.

## 1. What we learned

1. **A copy button is now part of the product, not an extra.** 60fps has "Copy prompt" on each shot. Its text only points an agent to the shot by ID and tells the user to connect the 60fps MCP, so it is useless without that tool. Ours can be complete text that works anywhere. [60fps shot](https://60fps.design/shots/claude-reflect-loading-animation), [Checklist Design](https://www.checklist.design/mobile/onboarding) ("Copy as plain text").
2. **Aliases on the card work for a person who knows another name.** [Component Gallery](https://component.gallery/components/) prints them under each name, and its search for "snackbar" returns Toast. A search for "popup message that disappears" showed no result after 1.5 s. Our search returned Toast for the same words.
3. **A picture without a name teaches no word.** The [Eyecandy](https://eycndy.com/) home grid is moving examples with no names, also after hover. Names are a separate text index of about 130 words. The visitor cannot join the two without clicking through.
4. **A simple drawing with one focal thing survives at card size.** [Data Viz Project](https://datavizproject.com/) and Component Gallery are readable at 230 px. Photo and film frames are not: one can see that something is special, but not which part.
5. **Reduced motion is mostly done badly.** With it on, Eyecandy GIFs still moved, [Godly](https://godly.website/) still played 12 videos, a 60fps shot still played, and in one [motion glossary](https://quang.design/engineer/animation-vocabulary) the demo shapes disappeared, leaving text only.
6. **Autoplay costs attention and loading.** Eyecandy on a phone showed large black gaps next to loaded cards after 6 s. WCAG asks for a way to pause, stop or hide motion that starts by itself, lasts over 5 s and sits beside other content ([2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)). Motion started by interaction should be possible to turn off unless it is essential ([2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), level AAA).
7. **For abstract ideas, the strongest sites let the reader act.** [The Evolution of Trust](https://ncase.me/trust/) says "let's play a game" before it explains. [Ciechanowski](https://ciechanow.ski/mechanical-watch/) gives a slider under each model, next to the sentence about it.
8. **Finding by look needs a filter by look.** Data Viz Project offers Family, Input, Function and Shape. 60fps offers Gestures, Patterns, Effects and Elements (shot filters were locked behind its paid plan).

## Answers to the five questions

### Autoplay, hover or click, with 12 or more cards?

Seen: Eyecandy autoplays GIFs; Godly autoplays video; [easings.net](https://easings.net/) keeps a still curve and moves a dot only on hover; the Quang glossary loops its demos and replays on click. easings.net is the calmest and every card is still readable when nothing moves.

Advice:

- Grid: no autoplay. The still picture must already show the idea (both states, or a ghost trail).
- Mouse and keyboard: play once on hover or focus.
- Phone: no hover. A tap opens the concept; there it plays once, with Replay. Put no second play button on a small card.
- Reduced motion: never autoplay and never hide. Show a strip of 3 labelled frames.
- Anything that loops longer than 5 s gets Pause.

### What makes a card recognizable at about 230 px?

Compared at 230 px in `cards-230.png`.

- One drawing, one focal thing, strong contrast with the background.
- The name directly under it, large. No cover text, no badge over the focal thing.
- Flat shapes with grey filler for the parts that do not matter. Ours already does this well.
- Words inside the picture only if they are the idea ("Undo"), at most about 4, never needed to read it.
- Under the name: one line of other names. A 3 to 6 line definition makes rows uneven and is not read at a glance (advice).

### How do good sites show ideas with no shape?

| Way | Seen at | Limit |
| --- | --- | --- |
| A bold symbol per idea | [Laws of UX](https://lawsofux.com/) (rings, dot grids) | Memorable after you know the name. A triangle does not explain "aesthetic-usability effect". The [Fitts's Law page](https://lawsofux.com/fittss-law/) has no interactive example. |
| Play it, then name it | The Evolution of Trust | Says about 30 minutes. Too long for a gallery. |
| Real case with numbered screens | [Deceptive Patterns](https://www.deceptive.design/types/hidden-costs) | Reading is needed. |
| Icon plus one short sentence, expand for more | [Growth.Design principles](https://growth.design/psychology) | 106 rows that look alike. The icon is decoration. |
| Reader changes one value | Ciechanowski | Needs a value that can change. |

Advice for behavior and reasoning: show one small scene, same objects twice, with only one thing changed. Label the two sides with what the person concludes. Let the visitor guess first ("Is opening with no plan safe?"), then reveal.

Why `tmp/sample-012/sample.png` is hard (our reading of the picture, not asked of the owner): the card shows only the trap (three open shops and "They all did well!"), so the card seems to claim the opposite of the concept. The reveal is visible only in the large view. The two views must be read and compared. Change: the card shows the reveal, 3 bright shops among 12 faded ones, with "You only see these 3".

### What must one screenshot of a concept page contain, in which order?

Seen: the Component Gallery Toast page puts name, "also known as", one sentence and one drawing above the fold. Data Viz Project adds Family, Function, Shape and the input data beside the drawing. Neither has a ready sentence to give an agent.

Advice, top to bottom, in one view of about 1440x900 or one 4:5 card:

1. Name, then "also called".
2. One sentence of meaning, plain words.
3. The example as before and after side by side, both labelled. For motion, 3 frames with times.
4. Arrows or labels on the parts, using the words an agent needs.
5. "Say it like this": one complete prompt sentence with its values (where, how long, what closes it), and a Copy button.
6. "Not the same as": the nearest neighbour with its small picture.
7. Small footer: product name, concept link.

Below the view: everyday descriptions, use and do not use, attributes, sources. No closed section may hide an item from 1 to 6. **Not tested:** whether an agent understands such a screenshot. That belongs to `prompting.md`.

### What do we do better, and what are the three biggest weaknesses?

Better (seen in our app on port 4173):

- Beginner words find the concept: "popup message that disappears" returns Toast.
- Original drawings in one style, with one focal thing. Name and meaning on every card.
- "You might describe it as" and "Easy to confuse with". We saw neither on the other sites.
- Questions as category names ("What opens on top of the page?"). No login or paywall.

Weaknesses:

1. **The visitor cannot take the words away.** The Toast view has Close, two state buttons and one related link, no copy. The app's Copy prompt is in Composer, for images only.
2. **Nothing shows behavior.** No animation ran on the UI/UX page. The card shows one state. "Goes away by itself" needs a button press to see.
3. **One screenshot misses key words.** "snackbar" is in the Toast record but not on its card or view. On a phone the view is taller than the screen, and there is no sentence to hand to an agent.

## 2. References

Rights: "not stated" means we saw no licence on the page read. Treat all as no reuse.

| Name and page | Does well | Does badly | Reuse rights seen | Opened |
| --- | --- | --- | --- | --- |
| [Eyecandy](https://eycndy.com/dollyzoom) | Many real examples per technique; giant name on its page | No names on cards; GIFs ignore reduced motion; examples sit below index, title and text | Not stated | 2026-12-25 |
| [60fps](https://60fps.design/glossary) | One large video per shot; tags; Copy link and Copy prompt | Prompt needs its MCP; filters locked; glossary is text only | Paid licence key; no resale | 2026-12-25 |
| [Component Gallery](https://component.gallery/components/toast/) | Aliases; one line drawing per card; 38 real examples | Sentence search gave nothing; drawings are still | Not stated | 2026-12-25 |
| [Data Viz Project](https://datavizproject.com/) | Recognise by shape; filters by look and purpose | Names small; little for a beginner who has no chart in mind | Not stated | 2026-12-25 |
| [Laws of UX](https://lawsofux.com/) | Calm cards: symbol, name, one sentence | Symbol does not show the behavior | CC BY-NC-ND 4.0 link | 2026-12-25 |
| [easings.net](https://easings.net/) | Still curve plus name; dot moves on hover; page gives code | Names are jargon; hover does not exist on phones | Not stated on page | 2026-12-25 |
| [Quang motion glossary](https://quang.design/engineer/animation-vocabulary) | Small live demo beside each term | Tiny squares, dim text; empty under reduced motion | All rights reserved | 2026-12-25 |
| [animations.dev vocabulary](https://animations.dev/vocabulary) | Says the names are for prompting an AI | Text list, no examples | Not stated | 2026-12-25 |
| [Mobbin glossary](https://mobbin.com/glossary/toast) | Synonyms and platforms at the top | Title only in the first screen | Copyright page | 2026-12-25 |
| [Checklist Design](https://www.checklist.design/mobile/onboarding) | Copy as plain text; short items with reasons | Words only | Not stated | 2026-12-25 |
| [The Evolution of Trust](https://ncase.me/trust/) | Question first, then play | Long; one idea at a time | Not stated on page | 2026-12-25 |
| [Mechanical Watch](https://ciechanow.ski/mechanical-watch/) | Reader controls the model beside the words | Very long (about 8,000 words) | Copyright | 2026-12-25 |
| [Seeing Theory](https://seeing-theory.brown.edu/basic-probability/index.html) | Chapter cards with an icon and name | Marked as archived | Not stated | 2026-12-25 |
| [Explained Visually](https://setosa.io/ev/) | One question per topic | Index is a text list | Not stated | 2026-12-25 |
| [Explorable Explanations](https://explorabl.es/) | Invites play | Long introduction before examples | Not stated | 2026-12-25 |
| [Deceptive Patterns](https://www.deceptive.design/types) | Short definitions; real cases | Cards have no pictures | Asks for attribution; terms not read | 2026-12-25 |
| [Growth.Design](https://growth.design/case-studies) | Strong "one question per story" title | Principles look alike; no case opened | All rights reserved | 2026-12-25 |
| [Refero](https://refero.design/) | Start by describing a task, with example tasks | Home shows no examples | Not stated | 2026-12-25 |
| [Godly](https://godly.website/) | Picture first, category chips | No words to learn; all moving | Copyright | 2026-12-25 |
| [Typewolf](https://www.typewolf.com/) | Name of the thing under each real example | Type only | Copyright | 2026-12-25 |
| [Fonts In Use](https://fontsinuse.com/) | Each name is set in its own typeface: the label is the example | Dense | Copyright | 2026-12-25 |
| [Refactoring UI](https://refactoringui.com/) | A tactic in one short command ("Use fewer borders") | Sales page; examples not studied | Copyright | 2026-12-25 |

## 3. Presentation patterns

In order of value to us (advice). Rows 1 to 4 first.

| Pattern | Seen at | Why it works | When it fails | How we could use it |
| --- | --- | --- | --- | --- |
| Copy the words | 60fps, Checklist Design | The visitor leaves with something usable | It is only a link or needs a tool | "Say it like this" plus Copy on every concept, complete text, values included |
| Other names beside the name | Component Gallery, Mobbin | Catches the word the visitor half knows | Long lists crowd the card | One line on card (2 names), all on page; the data exists |
| Before and after in one frame | Our sample-012 large view; easings page compares with linear | No clicking and no memory needed; one screenshot holds it | Too small at 230 px; too many differences | Page: side by side, replacing the toggle. Card: ghost of the first state |
| Still at rest, play on intent | easings.net | Calm grid; motion means something | The still is meaningless; phones have no hover | Poster shows the change; hover or focus plays once; tap opens on phones |
| Control one value | Ciechanowski, our Studio | Cause and effect is felt | No continuous value | Duration slider for toast; "show what is missing" for survivorship |
| Guess, then reveal | The Evolution of Trust | The visitor meets the bias in themself | Forced before browsing | One optional tap on behavior concepts |
| Filter by what it looks like | Data Viz Project, 60fps | Works with no name | Labels are expert words | Plain chips: "appears", "covers the page", "goes away", "stays" |
| Label is the example | Fonts In Use | Name and look cannot separate | Only for visual styles | Use in type, shadow or easing concepts |
| Many real examples | Component Gallery, Eyecandy | Shows what stays the same across looks | Rights; noise | Later: 2 or 3 of our own variants, not others' pictures |
| Text index of all names | Eyecandy, Mobbin, animations.dev | Fast scan for a half-known word | Teaches nothing alone | "All names" page, each with a tiny picture |
| Symbol for an idea | Laws of UX | Easy to remember | Decoration that looks like explanation | Avoid. Draw the behavior itself |
| Moving wall without names | Eyecandy, Godly | Exciting first impression | No word is learned | Do not use |

## 4. Limits

- [ShotDeck](https://shotdeck.com/) and [Game UI Database](https://www.gameuidatabase.com/) answered 403 with a browser check. Not studied.
- Mobbin app screens, 60fps PRO filters and Growth.Design case studies were not opened. No accounts or logins.
- Typewolf, Fonts In Use, Refero and Refactoring UI were only looked at on the first screens.
- Godly and Eyecandy motion was measured or framed, not judged over time. Ciechanowski's sliders were seen, not dragged.
- Phone views: Eyecandy, easings.net, Component Gallery, 60fps, Laws of UX, Data Viz Project and ours. Emulated only, no real device.
- The search comparison is one query on two sites. It does not measure search quality.
- A widely copied motion vocabulary appears in several places found by search. Only the two linked above were opened.
- No user test and no test of screenshots with an AI agent.
