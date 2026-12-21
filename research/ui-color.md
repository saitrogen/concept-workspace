# UI/UX pilot · Can people read and interpret a file status?

21 December 2026. Scope is visual communication in two ordinary web examples. The [earlier contrast probe](evidence/probes.md#contrast) already distinguishes emphasis from luminance. Use two specific meanings here. No separate entry for accessibility, color blindness or a pass score.

## Evidence and extraction

- [W3C Web Content Accessibility Guidelines 2.2, SC 1.4.3](https://www.w3.org/TR/WCAG22/#contrast-minimum), Level AA. For ordinary text or images of text use a minimum foreground/background contrast ratio of 4.5:1. Large text has a 3:1 minimum. Incidental content and logotypes have exceptions. See the definitions of [contrast ratio](https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio) and [relative luminance](https://www.w3.org/TR/WCAG22/#dfn-relative-luminance). Ratio compares luminances after adding 0.05 to both, lighter over darker. Compare before rounding.
- [W3C WCAG 2.2, SC 1.4.1](https://www.w3.org/TR/WCAG22/#use-of-color), Level A. Information, distinctions, actions and requested responses must have a visual cue beyond color alone. A visible word can identify a status even when a hue cannot be distinguished. This is separate from programmatic semantics.
- Firecrawl local retrieved WebAIM's [Contrast and Color Accessibility](https://webaim.org/articles/contrast/) including its contrast ratio, 1.4.3, exceptions and color use discussions. Firecrawl also retrieved the W3C [Use of Color editor's draft](https://w3c.github.io/wcag/understanding/use-of-color.html). That draft is explanatory and may change. The Recommendation and two published Understanding pages returned 403 via Firecrawl. Verified the two criteria directly against the published Recommendation through web retrieval. No reliance on blocked page bodies.

## Authoring decisions

Text contrast specializes the contrast probe. A large difference in type size alone cannot change the ratio. Use an ordinary opaque gray label on white and vary only its gray channel. The second comparison keeps status dots, rows and hues fixed and adds labels. Removing labels illustrates a problem even if surrounding text has strong contrast. These complementary tests justify navigation in both directions. A ratio cannot tell us whether a file status has a redundant cue. Neither study evaluates a whole site. No claims about individual perception, optimal colors or complete WCAG conformance.

Use original vector mockups and text equivalents, including the intentional failure states. No copied web illustrations, fonts or standards text. Sources are linked for review. No license for external media assumed.
