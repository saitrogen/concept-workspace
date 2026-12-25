# UI parts, first group

25 December 2026. Twelve parts of a screen for the UI/UX area, for [spec 011](../specs/011-ui-parts.md). All text is paraphrased. Pages were read with WebFetch, which returns a model summary of each page, and with the local Firecrawl for Viget and Apple. No source text or picture is copied. Limits are about what the sources can support.

## Claims

### Modal dialog

Claim: Blocks the page below; focus stays inside; Escape closes; not all dialogs are modal.

Sources, accessed 2026-12-25:

- [ARIA Authoring Practices: Dialog (Modal) pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- [Modal and Nonmodal Dialogs](https://www.nngroup.com/articles/modal-nonmodal-dialog/)
- [Component Gallery: Modal, other names](https://component.gallery/components/modal/)

Limits: Escape and focus are the W3C pattern for web pages, and products differ.

### Drawer

Claim: Edge panel that can be modal or sit beside the content.

Sources, accessed 2026-12-25:

- [Fluent 2: Drawer usage](https://fluent2.microsoft.design/components/web/react/core/drawer/usage)
- [Material Components for Android: Side sheets](https://raw.githubusercontent.com/material-components/material-components-android/master/docs/components/SideSheet.md)
- [Component Gallery: Drawer, other names](https://component.gallery/components/drawer/)

Limits: Atlassian treats its drawer as modal only and plans to remove it ([page](https://atlassian.design/components/drawer/usage), not cited in the record). The Material source is the Android library file, not m3.material.io. The alias side panel comes from the Component Gallery list.

### Popover

Claim: Attached to a control, usually closes on an outside click, not for warnings.

Sources, accessed 2026-12-25:

- [Human Interface Guidelines: Popovers](https://developer.apple.com/design/human-interface-guidelines/popovers)
- [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)

Limits: MDN says popovers made with its API are always nonmodal; other products may differ. Popup, popout and flyout are left out as aliases because each also names other overlays.

### Tooltip

Claim: Hover or focus description, takes no focus, never essential.

Sources, accessed 2026-12-25:

- [ARIA Authoring Practices: Tooltip pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/)
- [Tooltip Guidelines](https://www.nngroup.com/articles/tooltip-guidelines/)
- [WCAG 2.2, 1.4.13 Content on Hover or Focus](https://www.w3.org/TR/WCAG22/#content-on-hover-or-focus)

Limits: The W3C pattern has no task force consensus. NN/g calls the click or tap variant a popup tip. It is not added as an alias.

### Tabs

Claim: Panels swap in one place; different from navigation that opens pages.

Sources, accessed 2026-12-25:

- [ARIA Authoring Practices: Tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)
- [Tabs, Used Right](https://www.nngroup.com/articles/tabs-used-right/)
- [Tabs component](https://design-system.service.gov.uk/components/tabs/)
- [Component Gallery: Tabs, other names](https://component.gallery/components/tabs/)

Limits: NN/g also uses the phrase navigation tabs for page links, so the name alone does not settle the behaviour.

### Breadcrumbs

Claim: Links to parent pages by hierarchy, not history.

Sources, accessed 2026-12-25:

- [ARIA Authoring Practices: Breadcrumb pattern](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/)
- [Breadcrumbs guidelines](https://www.nngroup.com/articles/breadcrumbs/)
- [Breadcrumbs component](https://design-system.service.gov.uk/components/breadcrumbs/)
- [Component Gallery: Breadcrumbs, other names](https://component.gallery/components/breadcrumbs/)

Limits: Some sites use history trails; the sources advise against it.

### Pagination

Claim: Splits content into pages; not for short content or form steps.

Sources, accessed 2026-12-25:

- [Pagination component](https://design-system.service.gov.uk/components/pagination/)
- [Pagination element](https://ux.redhat.com/elements/pagination/)

Limits: The case for search results rests on GOV.UK guidance. No comparison with infinite scroll or a load more button is made in the record.

### Switch

Claim: Immediate effect; checkbox when a submit step follows.

Sources, accessed 2026-12-25:

- [ARIA Authoring Practices: Switch pattern](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)
- [Toggle Switch Guidelines](https://www.nngroup.com/articles/toggle-switch-guidelines/)
- [Component Gallery: Toggle, other names](https://component.gallery/components/toggle/)

Limits: Immediate effect is design guidance (NN/g), not part of the W3C role. Apple also uses checkboxes for single settings on the Mac.

### Combobox

Claim: Input with a pop-up list, editable or select-only.

Sources, accessed 2026-12-25:

- [ARIA Authoring Practices: Combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)
- [Dropdowns: Design Guidelines](https://www.nngroup.com/articles/drop-down-menus/), for typing being faster than a long list
- [Component Gallery: Combobox, other names](https://component.gallery/components/combobox/)

Limits: The record says usually type, because W3C includes a select-only form. Autocomplete is listed by the Component Gallery but is not added as an alias.

### Toast

Claim: Brief, takes no focus, timing and status message rules.

Sources, accessed 2026-12-25:

- [Toasts overview](https://developer.android.com/guide/topics/ui/notifiers/toasts)
- [Snackbar](https://developer.android.com/develop/ui/compose/components/snackbar)
- [WCAG 2.2, 4.1.3 Status Messages](https://www.w3.org/TR/WCAG22/#status-messages)
- [Understanding SC 2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)
- [Accessibility: Toasts](https://primer.style/accessibility/toasts/)
- [Component Gallery: Toast, other names](https://component.gallery/components/toast/)

Limits: Snackbar is used as an alias, as design systems do, although Android keeps two separate parts. The m3.material.io and m2.material.io snackbar pages gave no text. WCAG 2.2.1 applies when the toast is the only way to get the information.

### Skeleton screen

Claim: Placeholder layout; speed feeling not settled.

Sources, accessed 2026-12-25:

- [Skeleton Screens 101](https://www.nngroup.com/articles/skeleton-screens/)
- [A Bone to Pick with Skeleton Screens](https://www.viget.com/articles/a-bone-to-pick-with-skeleton-screens/)
- [Skeleton screens vs spinners, review of studies](https://lunchboxhands.com/blog/skeleton-screens-vs-spinners/)
- [Component Gallery: Skeleton, other names](https://component.gallery/components/skeleton/)

Limits: Viget: 136 people, simulated GIF loads, one interface. The Mejtoft 2018 paper could not be opened; its result comes only from the Lunchbox Hands review.

### Inline validation

Claim: Check beside the field during entry; timing is disputed.

Sources, accessed 2026-12-25:

- [Design guidelines for errors in forms](https://www.nngroup.com/articles/errors-forms-design-guidelines/)
- [Validation pattern](https://design-system.service.gov.uk/patterns/validation/)
- [WCAG 2.2, 3.3.1 Error Identification](https://www.w3.org/TR/WCAG22/#error-identification)

Limits: NN/g favours checking after the field; GOV.UK favours checking on submit.

## Wording changed for search

The inline validation record first mentioned email and password. Meaning search then offered it for the unrelated request reset my email password. Both words were removed.

## Not opened

- m3.material.io and m2.material.io pages for snackbars and side sheets returned a title with no text.
- The Mejtoft paper at dl.acm.org and on ResearchGate returned 403.
- An Android toast address under develop/ui/views returned 404; the guide address above worked.
- The Carbon create flows pattern page, looked up for the name side panel, returned 404.

The everyday phrases are our own wording. They have not been tested with beginners.

## Corrections after the first review, 25 December 2026

- **Drawer:** added the menu use. [Android navigation drawer](https://developer.android.com/develop/ui/compose/components/drawer) describes a slide-in menu that opens with a menu icon.
- **Toast:** the drawing no longer shows Undo, because Android allows an action only in a snackbar. [Primer](https://primer.style/accessibility/toasts/) asks for a way to keep a toast until the person dismisses it.
- **Combobox:** removed the GOV.UK Select page. It says nothing about typing to filter.
- **Skeleton screen:** the comparison of studies rests on a small personal site. A primary paper would be better.
- Everyday phrases now cover short words that beginners use, such as popup, three lines and autocomplete.
