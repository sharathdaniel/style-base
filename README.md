# StyleBase

[![Ask
DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/sharathdaniel/style-base)

**StyleBase is a minimal, opinionated SCSS architecture for building
scalable, token-driven design systems.**

It provides a clean, extensible styling baseline that teams can evolve
based on product needs without locking them into a UI kit or
utility-first workflow.

---

## Table of Contents

- [Purpose and Scope](#purpose-and-scope)
- [Core Principles](#core-principles)
- [Architecture](#architecture)
- [CSS Layers](#css-layers)
- [Theming Model](#theming-model)
- [Customization](#customization)
- [Layout Systems](#layout-systems)
- [Getting Started](#getting-started)
- [Tooling](#tooling)
- [Reference Implementation](#reference-implementation)

---

## Purpose and Scope

### What it is

- A style architecture, not a finished design system
- Token-driven (colors, spacing, typography)
- Built on modern CSS Layers for predictable overrides
- Framework-agnostic

### What it is not

- A drop-in UI kit
- A utility-first framework
- A replacement for Tailwind or Bootstrap
- A collection of pre-styled components

---

## Core Principles

### Layers over `!important`

Override order is managed through native CSS Layers and predictable
cascade flow instead of specificity escalation.

Use `!important` only for rare, utility-level exceptions where a
deterministic override is required (for example, accessibility helpers,
forced behavioral resets, or targeted overrides against third-party
inline styles). Keep it intentional, documented, and never the default.

### Tokens First

Design decisions live in tokens (base and semantic).

- Base tokens define raw values (colors, spacing, typography)
- Semantic tokens map meaning to those values
- Components consume semantic tokens only

This keeps components theme-aware and prevents value duplication.

### Rem-Based Scaling

Typography, spacing, and layout use `rem` units for accessibility and
consistent scaling.

- Spacing values are defined once in spacing tokens
- Utilities consume spacing tokens for class generation
- Components and layout use `rem()` directly for spacing (e.g., `rem(16)`)
- Values follow a 4px scale

`1px` is used only where visual precision is required (e.g., borders,
dividers).

Media queries remain in `px` to avoid unexpected behavior from user
font-size adjustments.

### Exceptions, Not Shortcuts

Utilities solve one-off layout or state problems.

They should not replace components.

```html
<!-- Avoid: utility chains as pseudo-components -->
<div class="u-d-flex u-items-center u-justify-between u-px-4 u-py-3">
  Submit
</div>
```

```html
<!-- Prefer: reusable component -->
<button class="app-c-btn app-c-btn-primary app-c-btn-md">Submit</button>
```

```html
<!-- Acceptable: one-off override -->
<button class="app-c-btn app-c-btn-primary app-c-btn-md u-mt-4">Submit</button>
```

---

## Architecture

All styling lives under `src/scss`:

    src/scss/
      abstracts/
      base/
      components/
      layout/
      tokens/
      utilities/
      main.scss

- **Abstracts**: Shared Sass logic with no CSS output (functions, mixins, scales)
- **Base**: Reset and global base styles (html/body defaults)
- **Components**: Reusable UI building blocks
- **Layout**: Macro-level structures and shared page wrappers
- **Tokens**: CSS custom properties, SCSS variables, and theme definitions
- **Utilities**: Single-purpose helpers and utility classes

---

## CSS Layers

StyleBase uses native CSS Layers in global stylesheets only:

```scss
@layer reset, base, plugins, components, utilities;
```

- Tokens do not participate in layer order, so token files never
  use `@layer`
- Layers define layer order for global styles and keep overrides
  predictable in cascade order without specificity escalation
- `plugins` is a reserved layer slot for vendor CSS ordering
  (typically loaded from `node_modules`)

---

## Theming Model

- A single base color palette is defined once in `tokens/_colors.scss`
- Each theme (light, dark) maps semantic tokens to that palette
- Components consume semantic tokens only
- Light theme is the `:root` default - works without any `data-theme` attribute
- Dark theme auto-applies via `prefers-color-scheme: dark` when no explicit theme is set
- Setting `data-theme="light"` or `data-theme="dark"` always overrides system preference

This allows full theme changes without rewriting component styles.

Each theme is split in two:

| File | Role |
| --- | --- |
| `themes/_light-tokens.scss` / `_dark-tokens.scss` | the token maps. Data only, emits no CSS |
| `themes/_light.scss` / `_dark.scss` | emit those tokens under the theme selectors |

`_dark.scss` runs a parity check that **fails the build** if the two themes do not
declare an identical token set, so a token added to one and forgotten in the other
is caught at compile time instead of silently resolving to nothing.

Shipping a light-only app? Dark auto-applies via `prefers-color-scheme`, so it has
to be unloaded deliberately - see
[Single Theme, Light Only](INSTALLATION.md#single-theme-light-only-optional).

---

## Customization

Customize in this order, then let components consume the updated values:

1. **Typography foundation**
   - `src/scss/tokens/_font.scss` (sizes, line heights, weights, families)
   - `src/scss/abstracts/mixins/_typography.scss` (role mappings like `h-lg`, `body-md`, `ui-sm`)
   - `src/scss/components/_typography.scss` for class-level usage changes (only when needed)
2. **Color foundation**
   - `src/scss/tokens/_colors.scss`
   - `src/scss/tokens/themes/_light-tokens.scss`
   - `src/scss/tokens/themes/_dark-tokens.scss`
   - (edit both - the parity check fails the build if they diverge)
3. **System scales**
   - `src/scss/tokens/_spacing.scss`
   - `src/scss/tokens/_icon.scss`
   - `src/scss/abstracts/_scales.scss`
   - `src/scss/abstracts/_control-sizes.scss` (button and text-field sizes: height, padding, gap, font size, icon, radius)
4. **Responsive breakpoints**
   - `src/scss/abstracts/mixins/_breakpoint.scss`
   - Breakpoint tiers (aligned with Tailwind v4):
     - `base: 0px`
     - `sm: 640px`
     - `md: 768px`
     - `lg: 1024px`
     - `xl: 1280px`
     - `2xl: 1536px`

**After changing the font or palette, re-check the values tuned for the defaults:**

- **Font:** the letter-spacing tokens (`--ls-*` in `src/scss/tokens/_font.scss`) are set for Inter, and a metric-matched fallback face, if you added one, must be recomputed or removed (see "Web font fallback" in `src/scss/STYLEBASE.md`).
- **Palette:** the theme token maps follow contrast rules listed at the top of `src/scss/tokens/themes/_light-tokens.scss` (text 4.5:1, control boundaries and focus rings 3:1). New colours can break them, so re-measure text, borders, focus rings and the hover and pressed states in both themes.

---

## Layout Systems

StyleBase provides dedicated flex and grid layout systems, both using a 12-column structure by default:

- `src/scss/utilities/_flex-layout.scss` for one-dimensional row-based layouts
- `src/scss/utilities/_grid-layout.scss` for two-dimensional column/row layouts

Both layout systems use the same responsive tier names:

- `sm`
- `md`
- `lg`
- `xl`
- `2xl`

Base is the default (no breakpoint prefix). Responsive class variants start at `sm` and up and use a Tailwind-style prefix, matching Bootstrap 6: `u-col-span-12 md:u-col-span-6 lg:u-col-span-4`.

Start with flex layout for most common UI composition needs (row/column alignment, spacing, and distribution in a single axis).
Choose grid layout when you need two-dimensional control across both rows and columns.

---

## Getting Started

See [installation guide](INSTALLATION.md) for adopting StyleBase - what to copy, framework setup, and configuration.

---

## Tooling

### Recommended Scripts

```json
{
  "scripts": {
    "lint:scss": "stylelint \"src/**/*.scss\"",
    "format:check": "prettier --check \"src/**/*.{scss,ts,tsx,js,jsx,html,json}\"",
    "prepare": "husky"
  },
  "lint-staged": {
    "src/**/*.scss": ["stylelint --fix", "prettier --write"],
    "src/**/*.{ts,tsx,js,jsx,html,json}": ["prettier --write"]
  }
}
```

### Package Manager

This repository uses **Yarn 4** (`packageManager` in `package.json`), with `nodeLinker: node-modules`.
The Yarn release is committed in `.yarn/releases/` and referenced by `yarnPath` in `.yarnrc.yml`, so any of these run the same Yarn 4.19:

- Corepack: `corepack enable`, then `yarn`
- A globally installed classic Yarn 1.22: it hands off to the committed release automatically
- No Yarn at all: `node .yarn/releases/yarn-4.19.0.cjs install`

```bash
yarn install            # CI uses `yarn install --immutable` (was `--frozen-lockfile`)
yarn up <pkg>           # bump a dependency (Yarn 1: `yarn upgrade`)
yarn set version 4.x    # update Yarn itself (refreshes .yarn/releases and packageManager)
```

Yarn 4 defaults that differ from Yarn 1: dependency install scripts are off (the build does not need them), and newly published versions are held back for 24 hours (`npmMinimalAgeGate`).

After cloning, run `yarn hooks:install` once to enable the pre-commit hook. It is a manual step because an install script would also run in projects that install StyleBase from GitHub, where Husky is not available.

### Quality Stack

- Stylelint for SCSS linting
- Prettier for formatting
- Husky + lint-staged for pre-commit enforcement

### Editor Setup

Recommended VS Code extensions:

- Prettier
- Stylelint
- SonarLint (optional, for additional static analysis)

### AI Assistants

StyleBase rules live in one file and load only for styling work, so they stay separate from your application instructions:

- `src/scss/STYLEBASE.md` - Canonical StyleBase rules. Edit rules only here
- `AGENTS.md` - Project-wide instructions with a pointer to `STYLEBASE.md`. Read by Codex, Aider, Antigravity, Zed, and other agent tools
- `CLAUDE.md` - Imports `AGENTS.md` via `@AGENTS.md`. Read by Claude Code
- `.cursor/rules/stylebase.mdc` - Cursor adapter. Loads `STYLEBASE.md` for matching files
- `.claude/rules/stylebase.md` - Claude Code adapter. Loads `STYLEBASE.md` for matching files

Adapters contain only file patterns and a reference to `STYLEBASE.md`, never copied rules. See [AI Rule Files](INSTALLATION.md#ai-rule-files-optional) for adoption steps.

### Git & Line Endings

This repository uses `LF` line endings across text files.
Using LF avoids cross-platform diffs, keeps commits cleaner, and matches most tooling and CI/Linux environments by default.

- `.gitattributes` enforces LF (`* text=auto eol=lf`)
- `.editorconfig` sets `end_of_line = lf`
- Prettier uses `endOfLine: "lf"`

Recommended Git setup for this repository only:

```bash
git config core.autocrlf false
git config core.eol lf
```

If your working tree has mixed line endings:

```bash
git add --renormalize .
yarn prettier --write .
```

---

## Reference Implementation

The repository includes an Angular application demonstrating how
StyleBase can be consumed in a real project.

The reference app illustrates:

- Token-driven component styling
- Layered override strategy
- SVG sprite-based icon usage
- Accessibility considerations

StyleBase itself remains framework-agnostic and can be used with
Angular, React, Vue, or any modern frontend stack.
