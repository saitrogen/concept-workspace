# Prompting: what a visitor must hand to an AI agent

Research only. Proposals here do not authorize work. Pages opened 25 December 2026. "Opinion" marks our own judgment.

## 1. What we learned

1. **The visitor's words will differ from ours, so keep many.** In a 1987 study, two people chose the same term for a thing with probability under 0.20. The authors advise unlimited aliases. [Furnas et al.](https://dl.acm.org/doi/10.1145/32206.32212)
2. **A name is not enough. The copied text must stand alone.** Official guidance asks for a clear result, context, constraints and specific detail. A useful test: would a colleague with no background understand it? [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices), [Google](https://ai.google.dev/gemini-api/docs/prompting-strategies)
3. **People also struggle to say how to check the result.** Three gaps are reported: what the model can do, how to instruct it, how to judge the output. So give a "how to check" line. [Gulf of Envisioning](https://arxiv.org/abs/2309.14459). Non-experts also adjust prompts unsystematically and generalize from one try. [Why Johnny Can't Prompt](https://dl.acm.org/doi/10.1145/3544548.3581388)
4. **Numbers and beats beat mood words for motion.** A vendor guide replaces "smooth" and "bouncy" with durations and spring values, and lists what moves, when, and how long. This is practice advice, not a study. [Kites Motion](https://kitesmotion.com/guides/ai-prompts-for-ui-animation)
5. **A screenshot shows only what is open, and may be shrunk.** Use large, sharp, upright text. Do not let line style or color alone carry meaning. [Anthropic vision](https://platform.claude.com/docs/en/build-with-claude/vision), [OpenAI vision](https://developers.openai.com/api/docs/guides/images-vision), [Gemini vision](https://ai.google.dev/gemini-api/docs/image-understanding)
6. **Image and video generators need a different text from agents.** They want a description of the visible result (subject, action, camera, light), not a list of questions. [OpenAI images](https://developers.openai.com/cookbook/examples/multimodal/image-gen-models-prompting-guide), [Google video](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/video/video-gen-prompt-guide)
7. **Links cannot carry much.** Two component sites put only install steps in their "open in" links and leave the source to Copy. [Shadcnblocks](https://www.shadcnblocks.com/blog/shadcn-copy-prompt), [shadcncraft](https://shadcncraft.com/docs/changelog/2026-09-copy-prompt)
8. **One "open in" link may send without review.** Two independent testers report that `chatgpt.com/?q=` submits at once when signed out. [Kenma #21](https://github.com/GhayyurAbbas/Kenma/issues/21), [qid.dev #8](https://github.com/MendeMatthias/qid.dev/pull/8)

## 2. References

| Name and link | Does well | Does badly or limit | Reuse rights | Opened |
| --- | --- | --- | --- | --- |
| [Anthropic prompting](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) | Context, reasons, examples; say what to do, not only what to avoid | General, not about visual effects | Cite and paraphrase only | 25 Dec 2026 |
| [Anthropic vision](https://platform.claude.com/docs/en/build-with-claude/vision) | Image before text; label several images; long edge 1568 px (standard) or 2576 px (high) before downscaling; under 200 px is risky | API limits; chat apps may differ | Same | 25 Dec 2026 |
| [OpenAI text](https://developers.openai.com/api/docs/guides/prompt-engineering) | Identity, instructions, examples, context | Written for developers | Same | 25 Dec 2026 |
| [OpenAI vision](https://developers.openai.com/api/docs/guides/images-vision) | Names weak points: small text, rotation, line styles, exact positions, counting | Sizes depend on model and detail setting | Same | 25 Dec 2026 |
| [OpenAI image prompting](https://developers.openai.com/cookbook/examples/multimodal/image-gen-models-prompting-guide) | Result and use first; visible details; "change only X" and keep the rest | Page held two model versions | Same | 25 Dec 2026 |
| [Gemini prompting](https://ai.google.dev/gemini-api/docs/prompting-strategies), [image](https://ai.google.dev/gemini-api/docs/image-generation), [image input](https://ai.google.dev/gemini-api/docs/image-understanding) | Be specific, state purpose, use camera words; upright, clear images | Examples are not proof for all models | Same | 25 Dec 2026 |
| [Gemini Omni](https://ai.google.dev/gemini-api/docs/omni), [Veo/Omni guide](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/video/video-gen-prompt-guide) | Camera terms incl. dolly zoom; one scene; times in seconds | Negatives differ: Omni takes "Do not..." in the prompt; a negative-prompt field takes plain nouns | Same | 25 Dec 2026 |
| [Furnas 1987](https://dl.acm.org/doi/10.1145/32206.32212) | Measured evidence for aliases | Predates language models | Abstract cited | 25 Dec 2026 |
| [NN/g founder essay](https://jakobnielsenphd.substack.com/p/prompt-driven-ai-ux-hurts-usability) | Names the writing barrier | Estimate from reading-skill data, not a measure of prompting | Cite only | 25 Dec 2026 |
| [Kites Motion](https://kitesmotion.com/) | Gallery; each clip has prompt, motion notes, timed keyframes | We did not see a full prompt | Creators' clips; do not copy | 25 Dec 2026 |
| [Transitions.dev tooltip](https://transitions.dev/transitions/tooltip-open-close/) | Named timing values, reduced-motion guard, usage | Code, little plain language | Not checked; do not copy | 25 Dec 2026 |
| [llms.txt proposal](https://llmstxt.org/) | Small index plus Markdown copy of each page | A proposal; agents must go and read it | Cite only | 25 Dec 2026 |
| [Component Gallery: toast](https://component.gallery/components/toast/) | Lists other names (snackbar) | No handoff text seen | Do not copy | 25 Dec 2026 |
| [Motion spring](https://motion.dev/docs/spring), [Apple springs talk](https://developer.apple.com/videos/play/wwdc2023/10158/), [MDN linear()](https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/linear) | Bounce and duration; springs keep speed when interrupted; zero bounce is still a spring | Library terms differ | Cite only | 25 Dec 2026 |
| [Dolly zoom](https://en.wikipedia.org/wiki/Dolly_zoom) | Mechanism and other names | Encyclopedia | CC BY-SA; we paraphrase | 25 Dec 2026 |
| [Goal-gradient study](https://home.uchicago.edu/ourminsky/Goal-Gradient_Illusionary_Goal_Progress.pdf), [Laws of UX](https://lawsofux.com/goal-gradient-effect/) | Field evidence: people speed up near a reward | Reward programs; do not assume every task | Cite only | 25 Dec 2026 |

## 3. Handoff patterns

| Pattern | Where seen | What the user gets | Why it works | When it fails | How we could use it |
| --- | --- | --- | --- | --- | --- |
| Copy page as Markdown | [Mintlify menu](https://www.mintlify.com/docs/ai/contextual-menu), [Neon](https://github.com/neondatabase/website/pull/6196) | The whole page as Markdown | Full context, no account | Too much; the wish is missing | Offer as "more detail", not the main button |
| Purpose-built prompt | [Shadcnblocks](https://www.shadcnblocks.com/blog/shadcn-copy-prompt) | Name, page link, install steps, task, "keep the design", source | Says what to do, not only what it is | Long; assumes a stack and coding agent | Main button: a short brief with a task |
| Instructions without source | [audiocn](https://github.com/audiocn/ui/pull/17) | Description, install command, usage, API, links | Avoids broken one-file copies | Agent needs network and tools | Keep our block stack-free |
| Setup command as prompt | [shadcn/ui](https://github.com/shadcn-ui/ui/pull/12947) | Ask to install a skill and run a command | Short, repeatable | Only for that tool | Not needed |
| Timed beat spec | [Kites](https://kitesmotion.com/guides/ai-prompts-for-ui-animation) | Stack, trigger, beats, interruption, reduced motion | Removes timing guesses | Too technical for a beginner | Borrow trigger, order, interruption |
| Long build spec | [MotionSites](https://motionsites.co/) | Layout, fonts, colors, order, timing | Reproduces one look | Teaches a page, not a word | Do not copy this model |
| Code with tokens | [Transitions.dev](https://transitions.dev/transitions/tooltip-open-close/) | CSS with named timing values | Exact | Web only | Optional "example values" |
| Open in chat link | [Mintlify](https://www.mintlify.com/docs/ai/contextual-menu), audiocn | A new chat with page context | One click | Length, sign-in, auto-send | Optional, after Copy |
| Open in tool from a file URL | [Open in v0](https://ui.shadcn.com/docs/registry/open-in-v0) | A registry item opens in v0 | Carries real code | Needs a public registry file; some features unsupported | Not for concepts |
| Index for agents | [llms.txt](https://llmstxt.org/) | Index and Markdown files | Agent can fetch exact facts | Visitor does nothing with it | Generate one `.md` per concept at build |
| Style code | [Midjourney](https://docs.midjourney.com/hc/en-us/articles/32180011136653-Style-Reference) | A short code or reference image for a look | Carries what words cannot | One vendor; teaches no term | Avoid as the main handoff |
| Name plus alternatives | [Component Gallery](https://component.gallery/components/toast/) | The terms other systems use | Helps search and recognition | No behavior | Always show "also called" |

**URL note (opinion from our code):** the app uses fragment addresses. A server does not receive the fragment, so an agent that fetches a `#/...` link is unlikely to get the concept. The block must not depend on its link.

## 4. Limits

- No study was found that compares a precise term with a vague phrase for building an effect. That a term helps is **opinion** until test C shows it. Likely failures without the word (also opinion): a near neighbor is built (modal for drawer, plain zoom for dolly zoom), or a generic fade replaces the effect.
- No study was found on reading motion from one still picture. Screenshot checklist items 5 to 7 are untested.
- `claude.ai/new?q=` and `chatgpt.com/?q=` are not documented in pages we opened. A guessed OpenAI help address returned 404. Reports can go out of date.
- API image limits may not match the ChatGPT, Claude or Gemini apps.
- Prompt and Copy buttons on product sites were read about, not pressed. Paid prompts were not seen.
- One guessed v0 documentation address returned 404; the shadcn page was used.
- Spring values, the 2,000-character margin and all test thresholds are suggestions.

## Proposal A. Words for your AI

Opinion, built on findings 1 to 4. Labels stay the same in every domain. "Check" is added to the five requested fields. Values are starting suggestions, not standards.

First line of every block: `Fill in the [brackets]. If any are left, ask me before you start.`

### Toast

```text
Fill in the [brackets]. If any are left, ask me before you start.

I want: a toast (also called a snackbar), a short message that appears over the screen to say what just happened.
Where: in [my app or page]. It appears after [the action, e.g. saving a photo], near the [bottom].
How it behaves:
- The page stays usable. Keyboard focus does not move.
- It goes away by itself after a few seconds, about [5].
- Screen readers announce it.
Avoid: using it for errors about one form field, or for news I must not miss. If it has a button such as Undo, keep it until I close it.
Ask me: What should it say? Does it need a button?
Check: I do the action, the message appears, I can keep working, and then it leaves.
```

### Spring easing

```text
Fill in the [brackets]. If any are left, ask me before you start.

I want: spring easing (a spring animation). The thing moves as if pulled by a spring: it goes a little past where it should stop, comes back, and settles.
Where: [the thing that moves] in [my app or page]. It moves when [I tap / it opens / ...].
How it behaves:
- It moves quickly, passes the end point slightly, then settles.
- A little bounce, not a wobble. Start with bounce 0.25 (0 means none) and about half a second.
- If I trigger it again while it moves, it turns from where it is, without a jump.
- With "reduce motion" turned on, it does not overshoot.
Avoid: repeated wobbling, a changed end position, and a new library without asking me.
Ask me: How bouncy: none, a little or a lot? What do you build with?
Check: in slow motion I can see it pass the end point once and come back.
```

### Dolly zoom (for a chat assistant)

```text
Fill in the [brackets]. If any are left, ask me before you start.

I want: a dolly zoom (also called the Vertigo effect). The camera moves toward or away from the subject while the lens zooms the opposite way.
Where: a [video / animation] of [the subject] in [the place].
How it behaves:
- The subject stays about the same size in the frame from start to end.
- The background visibly grows or shrinks behind the subject.
- One continuous shot of about [5] seconds.
Avoid: a plain zoom or a plain camera move, and cuts.
Ask me: Should the background close in (camera moves back) or fall away (camera moves in)?
Check: compare the first and last frame. Same subject size, different background size.
```

For a video generator, hand over one description and no questions: `One continuous shot, dolly zoom (Vertigo effect) on [subject] in [place]. The camera moves back while the lens zooms in. The subject stays the same size in the frame while the background grows and seems to close in. About 5 seconds.` A generator may still fail to do it; not tested.

### Goal gradient

```text
Fill in the [brackets]. If any are left, ask me before you start.

I want: to use the goal gradient effect: people tend to push harder the closer they are to a goal.
Where: [the task with steps, e.g. sign-up or a reward card] in [my app].
How it behaves:
- Progress is visible and shows how little is left.
- Steps already done count from the start.
- Near the end, the next step is clear and easy.
Avoid: fake progress, hidden steps, and moving the finish line.
Ask me: What is the goal, how many steps, and which steps has the person really done?
Check: at every step I can see what is done and what is left, and both are true.
```

Note: the study found that pre-given stamps sped customers up (an "illusion" of progress). Our honesty rule above is our choice, not a finding.

### What to store

| Field | Stored or automatic |
| --- | --- |
| Name, "also called" | Automatic from `name`, `aliases` |
| "I want" sentence | Automatic from name and `meaning`; hand-edit only if it reads badly |
| `brief.kind`: build, generate, advise | Store. It picks the template; `generate` drops "Ask me" |
| `brief.behaves` (2 to 4 lines) | Store. `attributes` are too terse; `detail` and `note` mix advice and exceptions |
| `brief.avoid` (1 to 3 lines) | Store. Optionally add one automatic "Not the same as ..." from a `confused-with` link |
| `brief.ask` (1 to 2 questions), `brief.check` | Store |
| `brief.values` (e.g. bounce, seconds) | Store only when useful, marked as suggestions, with source if claimed |
| `brief.where` hint (the bracket example) | Store |
| `generator` paragraph | Store for image and video concepts; extends today's prompt phrase |
| Block layout, first line, labels, link | Automatic |

`everyday` phrases stay out of the block. They are for finding the concept.

## Proposal B. What one screenshot must show

The current toast card (`app/tmp/after2/desktop-ui-ux-toast-1.png`, 920 by 758) shows name, meaning, phrases, "Blocks the page", "Stays" and the confusion note. It lacks "snackbar", the second state (only a button labeled "Moments later"), the closed "Look closer" text, the trigger and any request.

Checklist (opinion, informed by finding 5):

1. Term in large type, with "also called".
2. One-sentence meaning.
3. Kind and area: interface part, motion, camera move or behavior.
4. Trigger: "after you save".
5. All states at once, numbered left to right with time labels (`1 · 0 s`, `2 · 0.3 s`, `3 · 5 s`).
6. Motion: faded earlier positions, a solid arrow for direction, the end point marked, and a few words per frame ("passes the line", "settles"). For easing add a labeled position-over-time curve.
7. Camera moves: first and last frame side by side, plus a top view of camera and lens.
8. Behavior ideas: before and after of what the person sees and does.
9. Two to four behavior lines and one "not the same as" line. Nothing needed is behind a tab, hover or closed section.
10. "Example drawing: the photo and colors are not part of the idea."
11. A line such as "Ask me where I want this". A model may treat text in a picture as content, not as a request, so tell the visitor to type one sentence with it.
12. Long edge at most 1568 px, upright, sharp PNG, readable after a half-size shrink, no gallery around the card.

A "Save this card as an image" button that draws exactly these items is more reliable than a manual screenshot (opinion).

## Proposal C. "Open in" links

No link was clicked or submitted in this research.

| Link | Source of claim | Behavior and limit |
| --- | --- | --- |
| `claude://claude.ai/new?q=`, `claude://code/new?q=` | [Official](https://support.claude.com/en/articles/14729294-open-claude-desktop-with-a-link) | Fills the box for review; about 14,000 characters; needs the desktop app |
| `claude-cli://open?q=` | [Official](https://code.claude.com/docs/en/deep-links) | Fills, waits for Enter; 5,000 characters; needs Claude Code registered; GitHub strips the link |
| `https://cursor.com/link/prompt?text=` or `cursor://...` | [Official](https://cursor.com/docs/reference/deeplinks) | Review before run; 10,000 characters |
| `https://claude.ai/new?q=` | Third party only | Reported: fills, does not send; signed-out visitors lose the text at sign-in |
| `https://chatgpt.com/?q=` | Third party only | Reported: fills when signed in; **sends at once when signed out** |
| Gemini web | Third party only | One tester found no reliable prefill |

- The two testers above also use about 2,000 encoded characters as a safe ceiling. It is a precaution, not a published limit.
- Privacy: a `?q=` link puts the text in a web address sent to another company, and it may sit in browser history. Only the visitor's own click may do this. Name the company on the button.
- Recommendation: **Copy** is the main action. Add "Open in Claude" only after a manual check, and copy at the same time. Leave out a ChatGPT prefill; use "Copy and open ChatGPT".

## Proposal D. Repeatable test

**Runs.** Fresh agent each time, no repository, no web, same cheap model. Three inputs per concept: (A) the copied block with brackets filled from a fixed test sheet; (B) the screenshot only, plus "What is this? Build or describe it."; (C) control: the beginner's vague phrase plus the same test sheet. Three runs each, so 9 runs per concept and 36 for the four above. Describing and building are one answer.

**Output.** A single HTML file for interface and motion; a written plan for camera and behavior. For blank-bracket behavior, run A once unfilled: pass only if it asks before building.

**Score** each run against the record:

| Mark | Pass |
| --- | --- |
| Name | Says the term or a listed alias (B), or does not replace it with a neighbor (A) |
| Behavior | Every line in `brief.behaves` is met |
| Avoid | No item broken |
| Invention | No demanded feature that the input did not ask for and that changes the idea |

**Concept passes** when A and B each pass all marks in at least 2 of 3 runs, and C passes less often than A. If C does as well, the block adds nothing measurable for that concept.

**Check by machine where possible** (thresholds are our choice): spring, sample position and require a peak past the end, then settling; toast, element gone after the delay, focus unchanged, `role="status"`; dolly zoom, subject height within 10% and background scale changed by at least 25%. Behavior ideas need a second fresh agent with the checklist. Keep the generator output and video models as a manual check, since it needs an outside service and the owner's approval.
