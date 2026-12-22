# StyleBase Architecture

These rules govern StyleBase styles and class usage across frameworks. Application architecture and business logic are governed by the adopting project's instructions.

Unless stated otherwise, paths in this document are relative to the directory containing STYLEBASE.md.

- Follow rules exactly
- Do not improvise outside the system
- Prioritize consistency over creativity

---

## CRITICAL RULES - MUST FOLLOW

### Tokens

1. NEVER hardcode:
   - colors (#, rgb, hsl)
   - font sizes
2. ALWAYS use semantic tokens for colors and fonts:
   - --text-primary, --btn-primary-bg
   - NOT --primary-500, --neutral-200
3. Spacing in components/layout: use `rem()` directly (e.g. `rem(16)`), NOT `var(--space-*)` tokens
   - Spacing tokens (`--space-*`) are for utility class generation only
   - Values should follow the 4px scale: 0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 48, 56, 64

### Components

4. Components MUST:
   - use ONLY semantic tokens
   - NOT reference base tokens
   - NOT contain utility classes
5. Component naming:
   - app-c-{component}
   - app-c-{component}-{element}
   - app-c-{component}-{variant}
   - Use ONLY single hyphens - NO double underscores (`__`) and NO double hyphens (`--`) in class names
   - `--` is reserved exclusively for CSS custom properties, never for class names
   - State and modifier classes (`active`, `disabled`, `bg1`, `bg2`, etc.) are plain classes - no prefix, always scoped inside the component, never standalone

### CSS Properties

6. ALWAYS use logical properties for inline (horizontal) axis:
   - margin-inline-start NOT margin-left
   - padding-inline-end NOT padding-right
   - text-align: start/end NOT left/right
   - Physical top/bottom properties are allowed (margin-top, padding-bottom, etc.)
7. NEVER use:
   - left, right
   - margin-left/right
   - padding-left/right
   - float: left/right

### Units

8. Use rem() for spacing and sizing
9. EXCEPTION: borders/dividers -> use 1px
10. Use dvh NOT vh for viewport heights
11. Media queries MUST use px, not rem (breakpoint mixins handle this automatically)

### Layers

12. Respect CSS layers strictly:
    - reset -> @layer reset
    - base -> @layer base
    - plugins -> @layer plugins (reserved for vendor/third-party CSS)
    - components -> @layer components
    - utilities -> @layer utilities
13. NEVER write utilities inside component files

### !important

14. DO NOT use !important

    EXCEPT:
    - u-sr-only
    - u-d-none
    - *:u-hidden (responsive visibility)
    - u-pointer-none
    - [hidden] attribute reset

### Utilities

15. Utility rules:
    - Prefix: u-
    - Single responsibility only
    - Do not stack spacing utilities that set the same property (`u-p-4 u-pt-2`, `u-gap-4 u-row-gap-2`) - the narrower one does not reliably win. Use non-overlapping ones: `u-px-4 u-pb-4 u-pt-2`, `u-row-gap-2 u-col-gap-4`

---

## FILE PLACEMENT

- **Base:** `base/_{name}.scss` - `@layer base` only (reset, global html/body defaults in `_global.scss`)
- **Components:** `components/_{name}.scss` - imported via `components/_index.scss`, no `@layer` inside file
- **Utilities:** `utilities/_{name}.scss` - imported via `utilities/_index.scss`, no `@layer` inside file
- **Tokens:** `tokens/_*.scss` - only define values in `:root`, never use `@layer`
- **Themes:** split into data and emission - BOTH themes must always exist, never delete either:
  - `tokens/themes/_light-tokens.scss` / `_dark-tokens.scss` - the token maps and the `$theme` group list. Data only, no CSS.
  - `tokens/themes/_light.scss` / `_dark.scss` - emit the tokens via `emit-theme-tokens($theme)`.
  - `_dark.scss` runs `assert-theme-parity(...)`, which **fails the build** if the two themes do not declare an identical token set.
  - Light is the `:root` default; dark auto-applies via `prefers-color-scheme: dark` when no `data-theme` is set. Explicit `data-theme` attribute always overrides system preference.
  - `data-theme` also works on a nested section: tokens and the inherited text colour switch with it. The section sets its own background (e.g. `--bg-surface`).
- **Layout:** `layout/_{name}.scss` - uses `@layer components`; styles shared across multiple pages go in `layout/_common.scss`
- **Entry:** register new components in `components/_index.scss` via `@include meta.load-css('./{name}')`

---

## KEY ABSTRACTS

Use these - do not write raw equivalents.

**Breakpoints** (`abstracts/mixins/_breakpoint.scss`):
- `breakpoint-up(md)` >=768px | `breakpoint-down(lg)` <1280px (lg and below - inclusive)
- `breakpoint-between(md, lg)` | `breakpoint-only(base)`
- `has-hover { }` (hover + fine pointer) | `is-touch { }` (coarse pointer, no hover) - device capability queries
- Never use `base` as the lower bound in `breakpoint-between` - use `breakpoint-down` instead
- Named points: base (0px), sm (640px), md (768px), lg (1024px), xl (1280px), 2xl (1536px)

**Typography** (`abstracts/mixins/_typography.scss`):
- `text-style(body-md)` - sets font-size, line-height and letter-spacing
- `text-weight(medium)` - sets font-weight
- Variants: h-md, h-lg, h-xl, h-2xl, h-3xl, body-md, body-sm, ui-md, ui-sm, ui-xs
- Title roles (`components/_typography.scss`): `app-c-page-title` (h-2xl, bold), `app-c-section-title` (h-lg, medium), `app-c-subsection-title` (h-md, medium) - use them for headings instead of `u-fs-*` + `u-fw-*` chains. Titles use `text-wrap: balance`; `app-c-body-text` and `app-c-helper-text` use `text-wrap: pretty`
- Body text: the page default is the browser's 16px at `--lh-body` (respects user font settings; prose without a class uses it). `app-c-body-text` (body-md, 14px) is for UI copy beside the components, matching md controls. A dense app can lower the page default by setting `font-size` on `body` in its own base layer
- Line height: `body` sets `--lh-body`; every component that renders text sets its own (text fields `--lh-tight`, textareas `--lh-body`, buttons `--lh-none`), so none depends on inheritance
- Tracking: `--ls-normal` (0), `--ls-tight` (-0.01em), `--ls-tighter` (-0.02em). Headings 20-24px use tight, 28px and up tighter; body and UI text stay normal. Set through `text-style()`; the values suit Inter, so re-check them when you change the font. Utilities: `u-ls-normal`, `u-ls-tight`, `u-ls-tighter`
- Font-size scale: `--fs-2xs` 11, `--fs-xs` 12, `--fs-sm` 13, `--fs-md` 14, `--fs-lg` 16, `--fs-xl` 18, `--fs-2xl` 20 … `--fs-5xl` 32 (px); utilities `u-fs-<name>`
- Monospace: `--font-mono` (`tokens/_font.scss`) applies to `code`, `kbd`, `samp`, `pre` in `base/_global.scss`, at the parent's size (`1em`)
- Figures: `.app-c-badge` uses tabular figures; add `u-tabular-nums` to numbers that change in place (counters, table columns, timers)

**Web font fallback** (reducing layout shift when your web font loads)
- StyleBase ships no fallback `@font-face`: its metric overrides are only correct for one font
- For your font, define one in a `base/` partial (inside `@layer base`, loaded from `main.scss`): `font-family: 'Brand Fallback'; src: local('Arial');` plus `size-adjust`, `ascent-override`, `descent-override` and `line-gap-override` generated by capsize or fontaine from your font's metrics
- Put its family right after your primary font in `--font-body`: `var(--font-primary), 'Brand Fallback', var(--font-fallbacks)`
- Keep line heights explicit (unitless `--lh-*`, as above) so fallback and web font produce the same line boxes
- When you change fonts, recompute or delete the face and its `--font-body` entry - stale metrics are worse than none

**Utility naming:** a utility that maps 1:1 to a token is named after that token's prefix - `--fs-*` -> `u-fs-*`, `--fw-*` -> `u-fw-*`, `--lh-*` -> `u-lh-*`, `--ls-*` -> `u-ls-*`, `--icon-*` -> `u-icon-*`, `--text-*` -> `u-text-*` (colour). Do NOT use `u-text-*` for font size, despite the Tailwind convention: here `--text-*` is the text *colour* namespace.

**Layout naming:** layout utilities are named after the CSS property or keyword they set, not after a framework - `grid-column: span 4` -> `u-col-span-4`, `grid-row: span 2` -> `u-row-span-2`, `grid-column-start` -> `u-col-start-*`, `grid-template-rows` -> `u-grid-rows-*`, `column-gap` / `row-gap` -> `u-col-gap-*` / `u-row-gap-*`. The number after `span` is always a track count; the number after `start` is always a grid line. Breakpoint values and the `md:` prefix syntax follow Tailwind so projects that also use Tailwind see no surprises.

**Flex Layout** (`utilities/_flex-layout.scss`):
- Container: `u-flex-row` (flex wrap with default gap `--space-4`)
- Columns: `u-col-span-{1-12}`, `u-col-auto`, `u-col-fill`
- Responsive: Tailwind-style breakpoint prefix in front of the class - `sm:u-col-span-{1-12}`, `md:u-col-span-{1-12}`, `lg:u-col-span-{1-12}`, `xl:u-col-span-{1-12}`, `2xl:u-col-span-{1-12}` (applies to `auto`/`fill` too, e.g. `lg:u-col-fill`)
- Gaps: `u-gap-{key}`, `u-col-gap-{key}`, `u-row-gap-{key}`
- Always set the base tier: `md:u-col-span-6` alone matches no rule below `md` (unlike grid, which falls back to full width). Write `u-col-span-12 md:u-col-span-6`.
- Never put `u-flex-row` and `u-col-*` on the same element - the nested row rebinds `--flex-column-gap` and its children compute the wrong width. Wrap instead: `<div class="u-col-span-6"><div class="u-flex-row">`
- No `u-col-span-full` in flex - that is grid-only; `u-col-span-12` is the flex equivalent

**Grid Layout** (`utilities/_grid-layout.scss`):
- Container: `u-grid-row` (12-column CSS grid with default gap `--space-4`)
- Column spans: `u-col-span-{1-12}`, `u-col-span-full` (responsive variants same as flex)
- Column positioning: `u-col-start-{1-12}`, `u-col-span-{n}-center` (even n only: 2, 4, 6, 8, 10, 12), `u-col-end-last` (pairs with `u-col-start-{n}`, not a span - `u-col-span-6 u-col-end-last` leaves the start at `auto`, collapsing to one column)
- Responsive variants prefix the unchanged base class: `lg:u-col-span-6`, `lg:u-col-span-6-center`, `lg:u-col-start-4`, `lg:u-col-end-last`, `lg:u-row-span-2`, `lg:u-row-start-2`, `lg:u-grid-rows-3`
- The colon is plain in markup (`class="md:u-col-span-6"`) but must be escaped in CSS selectors (`.md\:u-col-span-6`) and in JS (`querySelector('.' + CSS.escape('md:u-col-span-6'))`). In SCSS, build responsive selectors with `breakpoint-prefix($bp)` from `abstracts/mixins/_breakpoint.scss` - it also escapes the leading digit of `2xl`
- Row tracks (container): `u-grid-rows-{1-6}` declares n equal rows (`repeat(n, minmax(0, 1fr))`; responsive variants same as columns); `u-auto-rows-{auto|min|max|fr}` sizes implicit rows (base only)
- Row spans: `u-row-span-{1-6}` (responsive variants same as columns)
- Row positioning: `u-row-start-{1-6}` - pair with `u-grid-rows-{n}` when the item must land on a known row
- No row equivalent of `u-col-end-last` or `u-col-span-{n}-center`: columns can offer them because the container always declares 12 tracks, the row count is not fixed, and grid line numbers must be literal integers (no `calc()`). Use `u-self-center` to centre within a row.
- Placement utilities (`u-col-span-*`, `u-row-span-*`, `u-col-start-*`, etc.) require `.u-grid-row` on the parent; container-level track utilities (`u-grid-rows-*`, `u-auto-rows-*`, `u-grid-auto-fit`, `u-grid-auto-fill`) are unscoped and work on any grid
- Auto helpers: `u-grid-auto-fit`, `u-grid-auto-fill`

Both layout systems are 12-column, mobile-first. Base is the default (no breakpoint prefix).
Prefer flex layout for most layouts (single-axis alignment, spacing, distribution). Use grid layout only when you need two-dimensional control across both rows and columns.

**Visibility** (`utilities/_visibility.scss`):
- Tailwind-style prefixes, same as layout: `md:u-hidden` hides at md and larger | `max-md:u-hidden` hides below md (md stays visible) | `md:max-xl:u-hidden` hides from md up to, not including, xl (md and lg)
- Breakpoints: `sm`, `md`, `lg`, `xl`, `2xl`, generated from `$breakpoints`. A `max-` bound is exclusive: to hide the base band only, write `max-sm:u-hidden`; for the 2xl band only, `2xl:u-hidden`
- Show only a range by combining a `max-` and a min class: `max-md:u-hidden xl:u-hidden` shows md and lg only. There is no `u-visible-*` counterpart by design.
- No unprefixed `u-hidden` - hiding at every size is `u-d-none`
- Never duplicate markup and hide one copy per breakpoint - reflow with `u-col-*` instead. Duplicated form controls break `id`/`label` pairing and bind twice.

**Control sizes** (`abstracts/_control-sizes.scss`) - the customization point for control dimensions:
- `$control-sizes` (`!default`) is the single place to resize text buttons and text fields. Per size (sm/md/lg/xl): height token, `padding-inline`, `padding-block` (textarea only), `gap` (icon to label, buttons only), font-size token, `icon` token (buttons only), radius token
- Read values with `control-size($size, $key)`; never copy them into a component. An unknown size or a missing key fails the build
- Edit the map in place (StyleBase is copied, not configured via `@use ... with`); keep all four sizes and every key

**Button sizing** (`abstracts/mixins/_button-size.scss`):
- `btn-size(sm|md|lg|xl)` - text-button per-size dimensions from `$control-sizes` (height, padding, gap, font, `--icon-size`)
- `btn-icon-size(xs|sm|md|lg|xl)` - icon-only button shape + per-size dimensions (`xs` is 16px visually with a 24px hit area; that `::after` hit area makes `scrollWidth` read 5px more than `clientWidth`, which is expected)
- Buttons never exceed their container (`max-width: 100%`). For a label that may not fit, wrap it in `<span class="app-c-btn-label">` to truncate with an ellipsis, and give the button a `title` with the full label

**Other mixins:** `truncate`, `line-clamp($n)`, `page-height`, `rtl { }`, `svg-mask($svg)`, `focus-ring($color)`, `selection-control-wrapper` / `selection-control-input($control-height)` / `selection-control-states($focus-ring)` / `selection-control-text($name)` (`abstracts/mixins/_selection-control.scss` - shared label wrapper, input reset, focus/disabled states and label text for checkbox, radio and toggle; include `-input` first and `-states` last inside the input rule). Checkbox, radio and toggle have one size: their label text is `ui-md` (14px), pairing with md (32px) buttons and text fields; change control and label together if a form needs another size. Rows are at least `--selection-row-height` (24px) tall, and `--selection-row-height-touch` (44px, also a minimum width) on touch-first devices; override those tokens to change the tap area

**Focus ring** (`abstracts/mixins/_focus-ring.scss`):
- `focus-ring(var(--btn-focus-ring))` - draws a two-layer ring (a `--focus-ring-gap` gap in `--bg-surface`, then the ring) and restores an outline under `forced-colors: active`
- Forced colors: any state shown only by a background (checked, selected, toggle track) needs an `@media (forced-colors: active)` block using system colours (`Highlight`, `HighlightText`, `CanvasText`, `GrayText`, `Canvas`). Do not use `forced-color-adjust: none`, except on a rule whose colours are all system colours and that shows text on a `Highlight` fill (otherwise Chromium paints a `Canvas` backplate behind the text)
- Use it for every `:focus-visible` state; never hand-roll the `box-shadow`

**rem()** (`abstracts/functions/_rem.scss`): `rem(16)` converts to `1rem`

---

## ADDING NEW THINGS

### New component
1. Create `components/_{name}.scss` - no `@layer` inside file (`components/_index.scss` wraps all components in `@layer components`)
2. Name base class `app-c-{name}`, use only semantic tokens
3. Register in `components/_index.scss`: `@include meta.load-css('./{name}')`

### New token
1. Add raw value to appropriate `tokens/_*.scss`
2. Map to semantic name in BOTH `themes/_light-tokens.scss` and `themes/_dark-tokens.scss` (adding it to only one fails the build via the parity check)
3. Reference the semantic token in components

### New token group
1. Add the map to both `_light-tokens.scss` and `_dark-tokens.scss`
2. Append it to the `$theme` list in both files - group order determines emission order

### New utility
1. Add to existing utility file or create `utilities/_{name}.scss`
2. No `@layer` in the file - `_index.scss` handles it
3. If new file: add to `utilities/_index.scss`

### New breakpoint
1. Add to `$breakpoints` map in `abstracts/mixins/_breakpoint.scss`
2. Keep the map ordered smallest to largest - flex, grid, and visibility utilities are generated from it in map order
3. Nothing to do in `_flex-layout.scss`, `_grid-layout.scss`, or `utilities/_visibility.scss` - the responsive `*:u-col-*`, `*:u-row-*`, `*:u-grid-rows-*`, and `*:u-hidden` variants are generated from `$breakpoints`
4. Update breakpoint lists in `STYLEBASE.md` and the project `README.md`

---

## SELF-CHECK (MANDATORY)

Before responding, verify:

- No hardcoded values used
- Only semantic tokens in components
- Logical properties used
- Correct layer applied
- Naming conventions followed

If any rule is violated - fix before responding.
