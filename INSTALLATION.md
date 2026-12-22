# Installing StyleBase

StyleBase is a copy-paste SCSS architecture. Copy the files you need into your project, configure your build tool, and start using it.

If you want to track StyleBase instead of owning a copy, install it from GitHub as a package (see [Install from GitHub](#install-from-github-alternative)). It is not published to the npm registry.

---

## What to Copy

### Core SCSS (Required)

Copy the entire `src/scss/` directory into your project:

    src/scss/                -> your-project/src/scss/
      STYLEBASE.md               StyleBase rules for AI assistants and developers
      abstracts/                 Shared Sass logic (functions, mixins, scales)
      base/                      Reset and global base styles (html/body defaults)
      components/                Reusable UI blocks
      layout/                    Page-level structures
      tokens/                    CSS custom properties and theme definitions
      utilities/                 Single-purpose helper classes
      main.scss                  Entry point - loads everything in layer order

This is the full style system. Do not cherry-pick individual folders - the system is designed to work as a whole.

> **Path note:** You can place the SCSS directory anywhere in your project. Just update your framework's Sass load path (`loadPaths` or `includePaths`) and the import path to match.

### Theme Bootstrap (Optional)

If you support manual theme switching, copy two snippets from this repo's `src/index.html` into your own HTML entry:

- the inline `<script>` in `<head>` that resolves the saved/system theme and sets `data-theme` before first paint
- the inline `<style>` FOUC guard that paints `--bg-page` (with a hardcoded fallback) before the stylesheet loads

Without these, automatic dark mode still works via `prefers-color-scheme`, but manually selected themes won't persist and dark-mode users may see a background flash on load.

### Single Theme, Light Only (Optional)

> **Do not simply leave the dark theme in place.** Dark auto-applies via `@media (prefers-color-scheme: dark)`, so a light-only app that ships the dark theme unchanged will render dark for every visitor whose OS is set to dark mode.

To ship light only, delete one line from `main.scss`:

```scss
/* Themes */
@include meta.load-css('tokens/themes/light');
@include meta.load-css('tokens/themes/dark');   /* <- remove this line */
```

That is the whole change. It removes the `prefers-color-scheme` block and the `[data-theme='dark']` rules, and keeps `color-scheme: light`, which is what makes native form controls and scrollbars render light on a dark-mode machine.

Also skip the Theme Bootstrap snippets above - in a light-only app the script has nothing to resolve, and it would actively set `data-theme="dark"` for dark-OS visitors.

**Keep `_dark.scss` and `_dark-tokens.scss` on disk.** Unloaded, they emit no CSS and cost nothing. Adding dark later is just restoring that one line, and the theme parity check comes back with it. (The "never delete either theme" rule in `STYLEBASE.md` is about maintaining the system - it does not require your app to *ship* both.)

**If you cannot edit the SCSS entry point,** set `data-theme="light"` on your `<html>` element instead. The auto-dark block is scoped to `:root:not([data-theme])`, so any `data-theme` value disables it, and `[data-theme='dark']` will not match `"light"`. This suppresses dark completely, but the unused dark CSS is still shipped.

**Dark only** follows the same shape in reverse - drop the `light` line instead - but the light theme also carries the `:root` defaults, so the dark file must then be responsible for every token. Removing light is not a supported swap; prefer light-only, or ship both.

### Tooling Config (Recommended)

These enforce consistent code quality. If you already have these in your project, merge the relevant rules rather than overwriting.

    .stylelintrc.json        SCSS linting rules (enforces logical properties, dvh, etc.)
    .prettierrc              Formatting (LF line endings, 2-space indent)
    .prettierignore          Excludes dist, lock files, etc.
    .editorconfig            Editor-level formatting consistency
    .gitattributes           Enforces LF line endings in git
    .husky/pre-commit        Runs lint-staged on commit
    .vscode/extensions.json  Recommends Prettier, Stylelint, SonarLint extensions
    .vscode/settings.json    Format-on-save, Stylelint auto-fix, disables built-in SCSS validation

### AI Rule Files (Optional)

The StyleBase rules live in `src/scss/STYLEBASE.md`, which is copied with the SCSS directory. The files below make AI assistants read it for styling work only, keeping it out of context for application logic.

    AGENTS.md                    Pointer to STYLEBASE.md - merge into your existing AGENTS.md
    CLAUDE.md                    Imports AGENTS.md via @AGENTS.md (Claude Code)
    .cursor/rules/stylebase.mdc  Cursor adapter, loads STYLEBASE.md by file pattern
    .claude/rules/stylebase.md   Claude Code adapter, loads STYLEBASE.md by file pattern

#### Adopting

1. Merge the `## Styling` pointer from `AGENTS.md` into your own `AGENTS.md`. Put your application and business-logic rules there, not in `STYLEBASE.md`.
2. Copy only the adapters for tools your team uses.
3. Adjust the adapter patterns to your structure and framework:
   - **Angular:** `.scss`, `.html`, plus the specific `.ts` files that contain inline templates. Do not match all `.ts` files - the rules would load for logic work too.
   - **React:** `.scss`, `.jsx`, `.tsx`.
   - **Other source roots** (`apps/`, `projects/`): change `src/` to match.
   - **Moved SCSS directory:** update the `STYLEBASE.md` path in `AGENTS.md` and each adapter.
4. **Copilot (optional):** add `.github/instructions/stylebase.instructions.md` with an `applyTo` pattern and a single line telling it to read `STYLEBASE.md`.

#### Maintaining

- Edit StyleBase rules only in `STYLEBASE.md`.
- Edit adapters only when file patterns or paths change. Never copy rules, breakpoint lists, or other architecture details into them.
- When adding a component with an inline template, add its file to both adapters.

#### Verifying

After setup or any adapter change, confirm each tool reads `STYLEBASE.md`:

- Ask it to edit an `.scss` file, an `.html` template, and an inline-template component (for example `src/app/icons/icon.component.ts`) without mentioning StyleBase.
- Check that it reads or cites `src/scss/STYLEBASE.md` in each case. Claude Code lists loaded rule files under `/memory`; Cursor shows applied rules in the chat context.

---

## Install from GitHub (Alternative)

Use this when several projects should follow StyleBase releases instead of each keeping its own copy. The package contains only `src/scss/` (plus README and LICENSE).

```bash
yarn add style-base@github:sharathdaniel/style-base#v0.4.1
# npm: npm install github:sharathdaniel/style-base#v0.4.1
```

Pin a tag, never a branch, so installs are reproducible. Yarn 4 refuses git dependencies by default; allow this repository in `.yarnrc.yml`:

```yaml
approvedGitRepositories:
  - 'https://github.com/sharathdaniel/style-base*'
```

npm 12 also blocks git dependencies by default; allow them for this install:

```bash
npm install --allow-git=all github:sharathdaniel/style-base#v0.4.1
```

Load the entry point from your global stylesheet with either approach:

- **Sass `pkg:` importer** (Dart Sass 1.71+): `@use 'pkg:style-base';` and `@use 'pkg:style-base/abstracts/mixins/breakpoint' as *;`. Add `new NodePackageImporter()` to your Sass `importers` (Vite: `css.preprocessorOptions.scss.importers`).
- **Load path**: add `node_modules/style-base/src/scss` to `loadPaths` / `includePaths`, then `@use 'main';` and `@use 'abstracts/mixins/breakpoint' as *;` work as in this repo.

Keep project-specific SCSS (vendor overrides, extra components) in your own folder and load it after StyleBase so it stays in the right layer. The AI rules ship too: point your `AGENTS.md` at `node_modules/style-base/src/scss/STYLEBASE.md`.

To upgrade, change StyleBase here, tag a new version (`vX.Y.Z`), then bump the `#vX.Y.Z` ref in the consuming project.

---

## What NOT to Copy

These are specific to the StyleBase reference repository:

    src/app/                  Angular reference application
    angular.json              Angular CLI config
    tsconfig.*                TypeScript configs
    package.json              Contains Angular-specific dependencies
    public/                   Static assets
    README.md                 Repository documentation
    INSTALLATION.md           This setup guide
    yarn.lock                 Dependency lock file
    .vscode/launch.json       Angular debugger config
    .vscode/tasks.json        Angular dev server task
    .github/                  CI/CD workflows for this repository

---

## Framework Setup

> **Do not install Tailwind, Bootstrap, or similar CSS frameworks
> alongside StyleBase.** They will conflict with the token system, CSS
> layers, reset styles, and utility classes. StyleBase is designed to be
> the sole styling foundation for your project.

### 1. Install Dependencies

Requires Node.js ^22.22.2, ^24.15.0, or >=26 (needed by Stylelint 18).

```bash
yarn add -D sass prettier stylelint stylelint-config-standard-scss husky lint-staged
```

Skip `sass` if your framework already bundles it.

#### Framework-Specific Tooling

The default Prettier and Stylelint configs cover `.html`, `.ts`, `.tsx`, `.jsx`, `.scss`, and `.css`. If you are using Vue, Svelte, or Astro, add the relevant plugins:

- **Vue**: Add `stylelint-config-standard-vue` and include `"vue"` in `stylelint.validate` (VS Code settings)
- **Svelte**: Add `prettier-plugin-svelte` and include `"svelte"` in `stylelint.validate` (VS Code settings)
- **Astro**: Add `prettier-plugin-astro`

Also add matching VS Code formatter entries (e.g., `[vue]`, `[svelte]`) to `.vscode/settings.json`.

### 2. Add Scripts

Add the linting and formatting scripts to your `package.json`. See the [Tooling](README.md#tooling) section in README for the recommended configuration.

### 3. Configure Your Framework

Each framework needs two things:
- An SCSS include path pointing to your `scss/` directory
- The `main.scss` loaded as a global stylesheet

#### Angular

```json
// angular.json -> architect.build.options
"stylePreprocessorOptions": {
  "includePaths": ["src/scss"]
},
"styles": ["src/scss/main.scss"]
```

#### Vite (React, Vue, Svelte)

```js
// vite.config.js
export default defineConfig({
  css: {
    preprocessorOptions: {
      scss: {
        loadPaths: ['src/scss']
      }
    }
  }
});
```

```js
// Import in your app entry (src/main.js / src/main.ts)
import './scss/main.scss';
```

#### Next.js

```js
// next.config.js
const nextConfig = {
  sassOptions: {
    loadPaths: ['src/scss']
  }
};
```

```tsx
// Import in app/layout.tsx or pages/_app.tsx
import '../src/scss/main.scss';
```

#### Webpack

```js
// webpack.config.js -> sass-loader options
{
  loader: 'sass-loader',
  options: {
    sassOptions: {
      loadPaths: [path.resolve(__dirname, 'src/scss')]
    }
  }
}
```

> Check your framework's documentation for version-specific SCSS configuration syntax.

### 4. Verify Layer Order

The layer declaration in `main.scss` must remain the first rule:

```scss
@layer reset, base, plugins, components, utilities;
```

### 5. Development Rules

- Use semantic tokens inside components
- Avoid hardcoded values
- Use utilities only for edge-case overrides
- Do not escalate specificity to solve ordering issues

### 6. Git Setup (Recommended)

```bash
git config core.autocrlf false
git config core.eol lf
```

---

## Post-Setup Checklist

- [ ] `src/scss/` directory copied into your project
- [ ] `main.scss` loads without build errors
- [ ] Stylelint runs clean (`yarn lint:scss`)
- [ ] Prettier formats SCSS files correctly
- [ ] Husky pre-commit hook fires on commit
- [ ] Light and dark themes render correctly - or, if shipping light only, the dark theme is unloaded and a dark-OS machine still renders light
- [ ] Your application serves the styles
- [ ] If using AI rule files: each tool reads `STYLEBASE.md` for SCSS and template edits (see [Verifying](#verifying))

---

## License

StyleBase is released under the **Zero-Clause BSD License (0BSD)**. Use it
freely in personal, commercial, or enterprise projects - no attribution
required, and no need to retain any notice in your source. See [LICENSE](LICENSE)
for the full text.
