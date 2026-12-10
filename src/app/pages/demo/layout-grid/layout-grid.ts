import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

interface Snippet {
  /** Completes the copy button's accessible name: "Copy <label> markup". */
  readonly label: string;
  /** Shown in the class strip and written to the clipboard verbatim. */
  readonly code: string;
}

/**
 * Markup for each card's class strip: one entry per strip, shown and copied
 * as-is. Utility classes only; the demo boxes' page styling is left out.
 */
const SNIPPETS = {
  flexColumns: {
    label: 'three column row',
    code: [
      '<div class="u-flex-row">',
      '  <div class="u-col-span-4">…</div>',
      '  <div class="u-col-span-4">…</div>',
      '  <div class="u-col-span-4">…</div>',
      '</div>',
    ].join('\n'),
  },
  flexNested: {
    label: 'nested row',
    code: [
      '<div class="u-flex-row">',
      '  <div class="u-col-span-4">',
      '    <div class="u-flex-row u-gap-0">',
      '      <div class="u-col-span-6">…</div>',
      '      <div class="u-col-span-6">…</div>',
      '    </div>',
      '  </div>',
      '  <div class="u-col-span-4">…</div>',
      '  <div class="u-col-span-4">…</div>',
      '</div>',
    ].join('\n'),
  },
  flexResponsive: {
    label: 'responsive row',
    code: [
      '<div class="u-flex-row">',
      '  <div class="u-col-span-12 sm:u-col-span-6 md:u-col-span-4 lg:u-col-span-3">…</div>',
      '  <div class="u-col-span-12 sm:u-col-span-6 md:u-col-span-4 lg:u-col-span-3">…</div>',
      '  <div class="u-col-span-12 sm:u-col-span-6 md:u-col-span-4 lg:u-col-span-3">…</div>',
      '  <div class="u-col-span-12 sm:u-col-span-6 md:u-col-span-4 lg:u-col-span-3">…</div>',
      '</div>',
    ].join('\n'),
  },
  flexAlign: {
    label: 'aligned row',
    code: [
      '<div class="u-flex-row">',
      '  <div class="u-col-span-4 u-self-start">…</div>',
      '  <div class="u-col-span-4 u-self-center">…</div>',
      '  <div class="u-col-span-4 u-self-end">…</div>',
      '</div>',
    ].join('\n'),
  },
  gridCenter: {
    label: 'centered column',
    code: ['<div class="u-grid-row">', '  <div class="u-col-span-6-center">…</div>', '</div>'].join(
      '\n',
    ),
  },
  gridEdge: {
    label: 'edge helper',
    code: [
      '<div class="u-grid-row">',
      '  <div class="u-col-start-4 u-col-end-last">…</div>',
      '</div>',
    ].join('\n'),
  },
  gridAutoFit: {
    label: 'auto-fit grid',
    code: [
      '<div class="u-grid-row u-grid-auto-fit">',
      '  <div>…</div>',
      '  <div>…</div>',
      '  <div>…</div>',
      '  <div>…</div>',
      '  <div>…</div>',
      '</div>',
    ].join('\n'),
  },
  gridTwoD: {
    label: 'two-dimensional grid',
    code: [
      '<div class="u-grid-row">',
      '  <div class="u-col-span-4 u-row-span-2">…</div>',
      '  <div class="u-col-span-4">…</div>',
      '  <div class="u-col-span-4">…</div>',
      '  <div class="u-col-span-4">…</div>',
      '</div>',
    ].join('\n'),
  },
  gridRowStart: {
    label: 'row start',
    code: [
      '<div class="u-grid-row">',
      '  <div class="u-col-span-6">…</div>',
      '  <div class="u-col-span-6">…</div>',
      '  <div class="u-col-span-4 u-row-start-3">…</div>',
      '</div>',
    ].join('\n'),
  },
  gridRowTracks: {
    label: 'row tracks',
    code: [
      '<div class="u-grid-row u-grid-rows-3">',
      '  <div class="u-col-span-4">…</div>',
      '  <div class="u-col-span-4 u-row-start-2">…</div>',
      '  <div class="u-col-span-4 u-row-start-3">…</div>',
      '</div>',
    ].join('\n'),
  },
  gridAutoRows: {
    label: 'equal-height rows',
    code: [
      '<div class="u-grid-row u-auto-rows-fr">',
      '  <div class="u-col-span-6">…</div>',
      '  <div class="u-col-span-6">…</div>',
      '  <div class="u-col-span-6">…</div>',
      '  <div class="u-col-span-6">…</div>',
      '</div>',
    ].join('\n'),
  },
} satisfies Record<string, Snippet>;

type SnippetKey = keyof typeof SNIPPETS;

interface CopyState {
  readonly key: SnippetKey;
  readonly ok: boolean;
}

/** Column numbers for the ruler and guide. Matches $grid-columns in utilities/_grid-layout.scss. */
const GRID_COLUMNS: readonly number[] = Array.from({ length: 12 }, (_, i) => i + 1);

/**
 * Rows of dashed cells for the column guide, matching each demo's row tracks. Where the demo's
 * rows are alike they share the height equally. The row-start demo's rows differ in height, and
 * its row 2 has no items, so it collapses to nothing. There each row is sized by a hidden copy
 * of that row's box, and row 2 gets no cells.
 */
const GUIDES = {
  oneRow: { rows: [1], tracks: null, spacers: [] },
  twoRows: { rows: [1, 2], tracks: 'repeat(2, minmax(0, 1fr))', spacers: [] },
  rowStart: {
    rows: [1, 3],
    tracks: 'auto 0 auto',
    spacers: [
      { row: 1, span: 6, label: 'u-col-span-6' },
      { row: 3, span: 4, label: 'u-col-span-4 u-row-start-3' },
    ],
  },
} as const;

const COPY_RESET_MS = 2000;
const ANNOUNCE_DELAY_MS = 100;
/** Reading line for scroll-spy, below the top of the scroller (just under the 24px anchor margin). */
const SPY_LINE_PX = 48;

@Component({
  selector: 'app-layout-grid',
  imports: [NgTemplateOutlet, RouterLink],
  templateUrl: './layout-grid.html',
  styleUrl: './layout-grid.scss',
})
export class LayoutGrid {
  /** One entry per grid column, for the ruler and the dashed column guide. */
  protected readonly columns = GRID_COLUMNS;

  /** Row layouts for the column guide, one per demo shape. */
  protected readonly guides = GUIDES;

  /** Id of the indexed section in view, for aria-current in the index. */
  protected readonly activeId = signal<string | null>(null);

  /** Last copy attempt, reflected on its button until the reset timer fires. */
  protected readonly copyState = signal<CopyState | null>(null);

  /** Text of the polite live region that announces copy results. */
  protected readonly liveMessage = signal('');

  private readonly route = inject(ActivatedRoute);
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');

  private stopSpy: (() => void) | null = null;
  private copyResetTimer: ReturnType<typeof setTimeout> | undefined;
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.stopSpy?.();
      clearTimeout(this.copyResetTimer);
      clearTimeout(this.announceTimer);
    });

    afterNextRender(() => {
      this.observeSections();

      // Deep link (/demo/layout-grid#auto-fit): jump there once, without moving focus.
      const fragment = this.route.snapshot.fragment;
      if (fragment) {
        this.scrollToId(fragment, 'instant', false);
      }
    });
  }

  protected snippetCode(key: SnippetKey): string {
    return SNIPPETS[key].code;
  }

  protected snippetLabel(key: SnippetKey): string {
    return SNIPPETS[key].label;
  }

  protected copyLabel(key: SnippetKey): string {
    const state = this.copyState();
    if (!state || state.key !== key) {
      return 'Copy';
    }
    return state.ok ? 'Copied' : 'Copy failed';
  }

  protected ariaCurrent(id: string): 'true' | null {
    return this.activeId() === id ? 'true' : null;
  }

  /**
   * In-page links. RouterLink writes the #fragment to the URL; this does the
   * scrolling, which the router cannot do inside the page's own scroll
   * container. Modified clicks (new tab, etc.) are left to the browser.
   */
  protected jumpTo(event: MouseEvent, id: string): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    this.scrollToId(id, 'auto', true);
  }

  protected async copy(key: SnippetKey): Promise<void> {
    let ok = true;
    try {
      await navigator.clipboard.writeText(SNIPPETS[key].code);
    } catch {
      // No Clipboard API (insecure context) or permission denied.
      ok = false;
    }
    if (this.destroyed) {
      return;
    }
    this.copyState.set({ key, ok });
    this.announce(ok ? 'Copied' : 'Copy failed. Select the code and copy it manually.');
    clearTimeout(this.copyResetTimer);
    this.copyResetTimer = setTimeout(() => this.copyState.set(null), COPY_RESET_MS);
  }

  /** Clears the live region first so a repeated message is announced again. */
  private announce(message: string): void {
    this.liveMessage.set('');
    clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(() => this.liveMessage.set(message), ANNOUNCE_DELAY_MS);
  }

  private scrollToId(id: string, behavior: ScrollBehavior, moveFocus: boolean): void {
    const target = this.scroller().nativeElement.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
    if (!target) {
      return;
    }
    // 'auto' defers to the scroller's CSS scroll-behavior, which is smooth only
    // under prefers-reduced-motion: no-preference.
    target.scrollIntoView({ behavior, block: 'start' });

    if (moveFocus) {
      const focusTarget = target.hasAttribute('tabindex')
        ? target
        : target.querySelector<HTMLElement>('.app-c-demo-heading-link');
      focusTarget?.focus({ preventScroll: true });
    }

    if (target.hasAttribute('data-spy')) {
      this.activeId.set(id);
    }
  }

  /**
   * Scroll-spy. Indexed sections carry data-spy and are in document order,
   * with each group before its demos. The current one is the last section
   * whose top is at or above a reading line near the top of the scroller, so
   * a group heading at the top wins over the first section below it. Above
   * the first section the first one stays current; at the bottom of the page
   * the last one wins, even when its top cannot reach the line.
   */
  private observeSections(): void {
    const root = this.scroller().nativeElement;
    const sections = Array.from(root.querySelectorAll<HTMLElement>('[data-spy]'));
    if (sections.length === 0) {
      return;
    }
    let frame = 0;

    const update = (): void => {
      frame = 0;
      let current = sections[0];
      if (root.scrollTop + root.clientHeight >= root.scrollHeight - 2) {
        current = sections[sections.length - 1];
      } else {
        const line = root.getBoundingClientRect().top + SPY_LINE_PX;
        for (const section of sections) {
          if (section.getBoundingClientRect().top > line) {
            break;
          }
          current = section;
        }
      }
      this.activeId.set(current.id);
    };
    const schedule = (): void => {
      if (frame === 0) {
        frame = requestAnimationFrame(update);
      }
    };

    root.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    this.stopSpy = () => {
      cancelAnimationFrame(frame);
      root.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
    update();
  }
}
