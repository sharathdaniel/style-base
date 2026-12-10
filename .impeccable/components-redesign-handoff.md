# Components page redesign: handoff (2026-12-10)

Status: critiques done, no code changed. Next step is the redesign spec, then implementation.

Critiques (read these first):
- .impeccable/critique/2026-12-10T00-30-53Z__src-app-pages-demo-components-components-html.md (18/36, findings F1-F25)
- .impeccable/critique/2026-12-10T00-43-30Z__src-app-pages-landing-landing-html.md (21/36, L1-L39 + motif verdicts)

Owner decisions:
- Edit only src/app/pages/demo/components/{components.html,.scss,.ts}. Component SCSS (app-c-*) and shared layout/sidebar unchanged.
- Address all 25 findings (F1-F25).
- Visual direction: echo landing using ONLY vetted motifs:
  - Specimen card from landing demo canvas: --bg-surface, 1px --border-light, --radius-2xl, no shadow/hover; toolbar --bg-surface-subtle with base class in --font-mono, no traffic dots.
  - Class strip from landing code window body: dark mono strip attached to card bottom (no nested card), var(--font-mono), muted --neutral-400, redefine borders inside strip, copy button with aria-live.
  - Rejected: eyebrows, glows, gradients, serif accent, hover on static, opacity muting, step numerals, stats band.
- Regroup: Actions / Form controls / Status. Button matrix (variant x size), field grids.
- Index: in-page sticky right rail (inner scroll container .app-c-page-scroll), compact list on mobile.
- TS: copy-to-clipboard, working button groups (signals + aria-pressed), scroll-spy (aria-current).
- No per-card theme switch; global header toggle only.
- Finale: composed settings-form example, then "Next: Layout grid" + back to top.
- Landing page P1 fixes (L1-L4) are a separate later task.

Verify with: yarn build, yarn lint:scss, yarn format:check, then screenshots at 1440 and 390, light and dark.
