# Motion and animation

Question: which words describe movement, and how do good sites show them? All pages were opened on 25 December 2026. Source keys in brackets are listed under References. "Ours" marks our own judgement, not a sourced claim.

## What we learned

1. **A list of terms with demos already exists several times over.** At least five sites animate the same vocabulary, mostly taken from one glossary, with near-identical wording [VOCAB, VOM, SAM, QUANG, STYLE]. Ours: do not build glossary number six. Start from what a beginner says, compare the look-alikes, and hand over a ready sentence.
2. **Looping demos need a pause control.** Motion that starts by itself, lasts over 5 s and sits beside other content must be pausable, stoppable or hideable (WCAG 2.2.2, level A) [W222]. Motion set off by interaction should also be able to be turned off (2.3.3, level AAA) [W233]. Ours: one page-wide pause, loop only what is on screen, and under `prefers-reduced-motion: reduce` show a still with a play button. Material 3's site has a page-wide pause button [M3].
3. **Some motion makes people ill.** The triggers reported are large movement relative to the screen, parallax, scroll-jacking, mismatched direction or speed, scaling and panning [ALA, MDNR, W233]. So parallax, dolly zoom and whip pan demos stay small, inside the box, and are never tied to the real page scroll (ours).
4. **A screenshot cannot show motion, and animation does not teach by itself.** A review found no proven advantage of animation over an informationally equal static graphic for teaching complex systems; animations were often too fast or complex to read [TVER]. Ours: each card also carries a still form (ghost trail or dots spaced by time, plus the curve) and its words inside the frame.
5. **Motion does help people follow a change.** In controlled tests on chart transitions, animation beat instant switching at tracking items, and staged steps often beat one direct move [HEER]. This supports "show before and after as one object moving", not decoration.
6. **Do not promise that stagger helps people track things.** Staggered starts had negligible or negative effect in multiple-object tracking [CHEV]. Teach stagger as a style and reading order.
7. **Real values make the words usable.** Sources give durations of about 100 ms for a toggle, 200 to 300 ms for a modal, and drag from 500 ms [NNG-D]; entering 225 ms, leaving 195 ms on mobile [M1-D]. Named curves differ between systems: CSS `ease-out` is `cubic-bezier(0, 0, .58, 1)` [MDN-E], Material's is `cubic-bezier(0, 0, .2, 1)` [M1-D]. Always copy the numbers, not only the name.
8. **Easing is easiest to see as a comparison (ours).** easings.net puts each curve beside linear [EAS]; SAM adds sliders and a "Use case / Abstract" switch [SAM]. Ours: two dots in lanes, same duration, one linear; show the curve beside them.

## What motion does to people

| Claim | Strength | Source |
| --- | --- | --- |
| The start of motion pulls attention automatically | Lab research; the point has been disputed (jerky animation was proposed as the cause) | [ONSET] |
| Animated transitions help track what changed | Controlled experiments, charts only | [HEER] |
| Animation aids learning of complex systems | Not supported against equal static graphics | [TVER] |
| A progress bar with backward-moving, decelerating ribs feels shorter (11% less) | One lab study | [HARR] |
| Skeleton screens reduce perceived wait | Practitioner guidance; we opened no study proving it | [NNG-S] |
| 0.1 s feels instant, 1 s keeps the train of thought, 10 s keeps attention | Long-standing guidance (1993), not an animation study | [NNG-R] |
| 35.4% of US adults aged 40+ had vestibular dysfunction (2001 to 2004) | Survey with a balance test. It does not measure sensitivity to screen motion | [AGR] |
| Ease-out suits entrances, motion should be brief, frequent actions need little or none | Expert guidance, not research | [NNG-D, HIG, M1-D] |

## References

Reuse rights: link and paraphrase only unless a licence is named. We did not check licences beyond the two GitHub repositories.

| Name | Link | Does well | Does badly | Reuse rights |
| --- | --- | --- | --- | --- |
| [SAM] Animation Vocabulary | http://animations.samkalok.com/ | Demo per term, sliders, use-case/abstract switch, code, search, loops on hover | Loops on hover only (touch not tested); long page | None seen |
| [VOM] Vocabulary of Motion | https://motion-vocabulary.vercel.app/ | Filter chips, replay and code buttons; says 96 terms, 78 demos | Abstract squares; some terms have no demo; 12 animations still ran with reduced motion emulated (kind of motion not checked); repo README says 24 demos | Repo has no licence |
| [QUANG] Animation Vocabulary | https://quang.design/engineer/animation-vocabulary | Compact grid, click to replay | Tiny square demos; look-alikes are hard to tell apart | None seen |
| [STYLE] StyleKit | https://www.stylekit.top/en/animations/vocabulary | Related terms and variants under each card | Small, faint demos | None seen |
| [VOCAB] animations.dev glossary | https://animations.dev/vocabulary | Clear short definitions, grouped | Text only as seen | None seen |
| animations.dev home | https://animations.dev/ | Asks the reader to judge two versions side by side | Paid course, closed to enrolment | None seen |
| [UIT] UI Terms | https://uiterms.com/ | Recognisable mini interfaces, search | Mostly layout and components; 12 animation terms | None seen |
| 60fps glossary | https://60fps.design/glossary | Terms for app gestures and patterns | Glossary page read as text definitions | None seen |
| [EAS] easings.net | https://easings.net/ | Curve gallery; detail page has CSS value, size/position/opacity demos, linear comparison | Names such as easeOutQuart mean nothing to beginners | GPL-3.0 repository |
| [GSAP] ease visualiser | https://gsap.com/docs/v3/Eases/ | Curve with preview and matching code | Built for coders | Not checked |
| [MOT] Motion | https://motion.dev/docs/react-transitions | Spring settings: bounce, visualDuration, stiffness, damping, mass | Developer reference | Not checked |
| [HIG] Apple motion | https://developer.apple.com/design/human-interface-guidelines/motion | Purpose, comfort, let people cancel motion | Few demos; no values | Not checked |
| [M3] Material 3 motion | https://m3.material.io/styles/motion/overview | Spring-based system; page-wide pause | Firecrawl got no text; only the top was viewed | Not checked |
| [M1-D] Material 1 (archived) | https://m1.material.io/motion/duration-easing.html | Exact curves and durations, do/don't | Marked unmaintained | Not checked |
| Material 1 choreography | https://m1.material.io/motion/choreography.html | Shared elements, continuity | Unmaintained | Not checked |
| [MDN-E] easing function | https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function | Exact keyword values | Reference only | Not checked |
| MDN linear() | https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/linear | Custom curves such as bounce | Technical | Not checked |
| [MDN-S] scroll-driven animations | https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations | scroll() and view() timelines | Technical | Not checked |
| [MDN-V] View Transition API | https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API | Page and shared transitions | Technical | Not checked |
| [MDNR] MDN reduced motion | https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion | Setting per operating system | Demo warns it may trigger symptoms | Not checked |
| web.dev reduced motion | https://web.dev/articles/prefers-reduced-motion | How to design the reduced version | Long | Not checked |
| [W222] pause, stop, hide | https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html | The rule itself | Dense | Not checked |
| [W233] animation from interactions | https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html | Defines motion animation | Dense | Not checked |
| [ALA] safer web animation | https://alistapart.com/article/designing-safer-web-animation-for-motion-sensitivity/ | Concrete triggers from sufferers | Interviews, not a study | Not checked |
| [NNG-D] duration | https://www.nngroup.com/articles/animation-duration/ | Plain values | Opinion-based | Not checked |
| [NNG-R] response times | https://www.nngroup.com/articles/response-times-3-important-limits/ | Three limits | Old | Not checked |
| [NNG-S] skeleton screens | https://www.nngroup.com/articles/skeleton-screens/ | Skeleton, spinner or bar by wait length | Little evidence shown | Not checked |
| [P12] 12 principles | https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation | Each principle with a picture | Character animation, not interfaces | Not checked |
| [SB] StudioBinder moves | https://www.studiobinder.com/blog/different-types-of-camera-movements-in-film/ | Each move with film clips and purpose | Video clips, long text | Not checked |
| [SB-P] push-in | https://www.studiobinder.com/camera-shots/camera-movements/push-in-shot/ | Push-in against zoom | Needs film clips | Not checked |
| [SB-Z] dolly zoom | https://www.studiobinder.com/camera-shots/camera-movements/dolly-zoom-shot/ | Plain definition | Same | Not checked |
| [VEO] Veo 3.1 prompt guide | https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-veo-3-1 | Camera words in real video prompts | One vendor's model | Not checked |
| Codrops | https://tympanus.net/codrops/ | Creative web demos (home page only read) | Not a dictionary | Not checked |

Research: [HEER] https://vis.stanford.edu/files/2007-AnimatedTransitions-InfoVis.pdf · [CHEV] https://pubmed.ncbi.nlm.nih.gov/26356938/ · [TVER] https://hci.stanford.edu/courses/cs448b/papers/Tversky_AnimationFacilitate_IJHCS02.pdf · [HARR] https://www.chrisharrison.net/projects/progressbars2/ProgressBarsHarrison.pdf · [ONSET] http://abrams.wustl.edu/files/SmithAbrams2018.pdf · [AGR] https://pubmed.ncbi.nlm.nih.gov/19468085/

## Candidates

Best first. "Vs" names the look-alike to show beside it. Values in agent sentences are our starting points unless a source is given for them.

| Name (vs) | Other names | Beginner says | Sees or feels | Smallest live example | Words to give an agent | Sources | Conf. |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 Ease-out (vs 2) | deceleration, slow out | "starts fast and lands softly" | Responsive arrival | Two dots cross, one linear, one ease-out, with curve | "Move the panel in over 250 ms with ease-out, `cubic-bezier(0, 0, 0.2, 1)`: fast start, gentle stop." | M1-D, NNG-D | high |
| 2 Ease-in (vs 1) | acceleration | "slow to get going, then shoots off" | Leaving | Card waits, then speeds off the edge | "Exit over 200 ms with ease-in, `cubic-bezier(0.4, 0, 1, 1)`: slow start, fast finish." | M1-D, MDN-E | high |
| 3 Ease-in-out (vs 1, 4) | standard curve, S-curve | "smooth at both ends" | Calm travel | Dot shuttles A to B and back | "Move between the two positions in 300 ms with ease-in-out, `cubic-bezier(0.4, 0, 0.2, 1)`." | M1-D, MDN-E | high |
| 4 Linear (vs 3) | constant speed | "robotic" | Mechanical; right for spinners, tickers | Ticks spaced evenly under a dot | "Animate at constant speed with `linear` timing, no acceleration." | MDN-E, VOM | high |
| 5 Overshoot (vs 6, 7) | back-out, pop | "goes a bit too far, then comes back" | Playful snap | Box scales past a dashed outline and settles | "Scale in from 0.8 to 1 over 400 ms with `cubic-bezier(0.34, 1.56, 0.64, 1)`, passing 1 once before settling." | EAS | high |
| 6 Spring (vs 5, 7) | physics motion | "jiggles like it is on a spring" | Alive, several dying wobbles | Block on a drawn coil settles | "Use a spring, not a fixed curve: Motion `type: 'spring', visualDuration: 0.4, bounce: 0.35`." | MOT | high |
| 7 Bounce (vs 5, 6) | ease-out bounce | "hits the floor and hops" | Impact; never passes the floor | Ball drops, three shrinking hops | "Drop the icon and let it bounce three times off the baseline, each hop lower, never going below it, 700 ms." | EAS | high |
| 8 Stagger (vs 9) | cascade | "one after another" | Ordered reading | Five bars rise in turn | "Fade and rise each list item 12 px over 250 ms, starting each 60 ms after the one before." | VOCAB, CHEV | high |
| 9 Crossfade (vs 10, 11) | dissolve | "one melts into the other" | Soft swap, nothing travels | Sun picture fades into moon in place | "Crossfade the two views in the same position over 250 ms, changing opacity only." | VOCAB | high |
| 10 Morph (vs 9, 11) | shape transition | "the shape turns into another" | One object changes | Menu lines become an X (SVG) | "Morph the menu icon into a close icon by rotating and moving the same lines over 250 ms; do not swap images." | NNG-D, VOCAB | high |
| 11 Shared element (vs 9, 10) | container transform, hero, continuity | "the little picture grows into the big page" | You know where you came from | Thumbnail expands into a detail header | "Make the tapped thumbnail travel and grow into the header image over 350 ms (View Transition API, same `view-transition-name`)." | M1 chor., MDN-V, HEER | high |
| 12 Anticipation (vs 5) | wind-up | "pulls back before it goes" | Warning, then action | Arrow draws back, then fires | "Before moving right, shift 10 px left over 120 ms, then launch with ease-out." | P12, SAM | high |
| 13 Squash and stretch (vs 7) | deformation | "rubbery" | Weight and softness | Ball stretches falling, flattens on landing | "Stretch the ball along its path and flatten it on impact, keeping its area constant (scaleX = 1 / scaleY)." | P12 | high |
| 14 Follow-through (vs 6) | overlapping action, drag | "the loose bits keep going" | Inertia | Block stops, its tail swings on | "When the card stops, let the attached tag keep swinging and settle about 200 ms later." | P12 | high |
| 15 Parallax (vs 16, 18) | depth scrolling | "background moves slower" | Depth | Window with three hill layers auto-scrolling | "On scroll, move the background at 0.4 and the midground at 0.7 of foreground speed; turn it off for reduced motion." | ALA, VOCAB, W233 | high |
| 16 Scroll reveal (vs 17) | fade-in on scroll | "things appear as I scroll" | Plays once on entry | Mini page scrolls; cards rise at a line | "When a section is 20% into view, fade it in and raise it 24 px over 400 ms, once." | VOCAB, MDN-S | high |
| 17 Scroll-driven / sticky story (vs 16) | scrubbing, pinned section | "it stays while I scroll and changes" | You control progress; reverses | Pinned shape transforms while text scrolls, then reverses | "Pin the graphic with `position: sticky` and tie its progress to scroll position, so scrolling back reverses it." | MDN-S, VOCAB | medium |
| 18 Marquee (vs 16) | ticker | "text that runs sideways forever" | Endless band | Logo strip loops with a pause button | "Loop the logo row left at a constant 40 px/s with no visible seam; pause on hover and provide a pause button." | VOCAB, W222 | high |
| 19 Shake (vs 6) | wiggle, error shake | "it says no" | Rejection | Password field shakes side to side | "On wrong input shake the field sideways 8 px, three times in 300 ms, and also show an error message." | VOCAB, HIG | high |
| 20 Press and hover lift | tap feedback; hover elevation | "button pushes in", "card floats up" | Clickable | Pointer hovers (lift), then presses (shrink) | "Hover: raise 4 px with a larger shadow in 150 ms. Press: scale to 0.97 in 100 ms." | SAM, NNG-D | high |
| 21 Skeleton shimmer (vs 22) | placeholder, shimmer | "grey boxes with a shine" | Layout is coming | Grey card with sweep, then content | "While loading (under 10 s), show grey blocks matching the final layout with a left-to-right shimmer." | NNG-S | high |
| 22 Spinner and progress bar (vs 21) | indeterminate, determinate | "spinning circle", "filling bar" | Unknown against known time | Spinner above a filling bar | "Use a spinner when duration is unknown; for waits over 10 s use a progress bar showing percent done." | NNG-R, NNG-S | high |
| 23 Pan (vs 25) and tilt | camera turns | "camera looks sideways / up" | Camera stays put, view rotates | Top-view camera icon swivels beside its view | "Camera fixed on a tripod, slow pan left to right." For tilt: "slow tilt up from base to top." | SB, VEO | high |
| 24 Push-in (vs zoom) | dolly in | "camera creeps closer" | Focus, tension | Split: push-in (layers shift) beside zoom (all scales equally) | "Slow dolly push-in toward the face, camera physically moving forward, not a lens zoom." | SB-P, VEO | high |
| 25 Truck (vs 23) | lateral tracking | "camera slides sideways" | Near things pass faster than far | Same scene as pan, camera translates | "Camera trucks left to right alongside the subject, keeping the same facing direction." | SB | high |
| 26 Dolly zoom (vs 24) | vertigo effect, zolly | "background stretches, person stays" | Unease | Figure fixed size, background grows (SVG, 3D maths) | "Dolly zoom: camera moves in while the lens zooms out, subject stays the same size, background appears to stretch." | SB-Z | high |
| 27 Whip pan (vs 23) | swish pan | "super fast blur turn" | Energy, scene change | Scene A blurs sideways into scene B | "Whip pan right with heavy motion blur, landing on the next scene." | SB | medium |
| 28 Magnetic button (vs 20) | cursor attraction | "button follows my mouse" | Pull | Ghost cursor nears; button leans to it | "When the pointer is within 60 px, move the button up to 8 px toward it and spring back when it leaves." | none opened | low |

**Easy to confuse, so build as compare sets:** 1-2-3-4 (curves); 5-6-7 (past the target, wobble, floor hit); 9-10-11 (swap, reshape, travel); 15-16-17 (scroll); 23-25 (turn or slide); 24-26 and zoom (move or lens).

**Also name, lower priority:** duration, delay, arcs, reveal/wipe, swipe to dismiss, rubber-banding, hold to confirm, ripple, number ticker, line drawing, handheld, arc shot, crane, staging, secondary action.

**Reduced motion** is a rule for every card and could also be a card: the same change shown as travel and as a plain fade. Agent words: "Honour `prefers-reduced-motion: reduce`: replace movement, scaling and parallax with a short opacity change or none; keep the information." [MDNR, ALA, web.dev]

## Limits

- Firecrawl: W3C returned 403 and Material 3 no text; WCAG pages were read with WebFetch, which summarises through a small model. Material 3 values were not read.
- PubMed blocked one record (Abrams and Christ 2003); the 2018 follow-up PDF was read instead. Springer returned 503.
- Papers were read in extracts (abstract and key passages), not end to end.
- Sites were checked by first screen or one scroll at 1280 px. Phone width, touch, sliders and copy buttons were not tested.
- No study opened shows that a looping 360 by 240 demo is recognised in 3 s. The candidate order and that claim need testing with beginners.
- Magnetic button has no opened source. Agent sentences were not tried on an agent or video model.
- Curve names are not standard across tools, and "bounce" in Motion means spring bounciness, not a floor bounce [MOT, EAS].
