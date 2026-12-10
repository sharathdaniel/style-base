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
import { IconComponent } from '../../../icons/icon.component';

interface Snippet {
  /** Completes the copy button's accessible name: "Copy <label> markup". */
  readonly label: string;
  /** Shown in the class strip and written to the clipboard verbatim. */
  readonly code: string;
}

/** Markup for each card's class strip: one entry per strip, shown and copied as-is. */
const SNIPPETS = {
  registry: {
    label: 'icon registry',
    code: [
      '<!-- src/app/icons/icon-registry.component.html -->',
      '<symbol id="icon-home" viewBox="0 0 24 24" fill="none">',
      '  <path d="…" fill="currentColor" />',
      '</symbol>',
      '',
      '<!-- Any template; import IconComponent in its component -->',
      '<app-icon name="icon-home" class="app-c-icon"></app-icon>',
    ].join('\n'),
  },
  accessibleNames: {
    label: 'accessible name',
    code: [
      '<!-- Standalone: the icon is the only content -->',
      '<app-icon name="icon-user" ariaLabel="Account" class="app-c-icon u-icon-lg"></app-icon>',
      '',
      '<!-- Decorative: the text beside it says the same -->',
      '<app-icon name="icon-home" class="app-c-icon"></app-icon> Home',
      '',
      '<!-- Inside a button: the button carries the name -->',
      '<button type="button" class="app-c-btn app-c-btn-secondary app-c-btn-icon-md" aria-label="Home">',
      '  <app-icon name="icon-home" class="app-c-icon"></app-icon>',
      '</button>',
    ].join('\n'),
  },
  sizes: {
    label: 'icon size',
    code: '<app-icon name="icon-home" class="app-c-icon u-icon-xl"></app-icon>',
  },
  colour: {
    label: 'icon colour',
    code: '<app-icon name="icon-user" class="app-c-icon u-icon-xl u-text-success"></app-icon>',
  },
  mask: {
    label: 'mask icon',
    code: [
      '// Component SCSS',
      "@use 'abstracts/mixins/svg-mask' as *;",
      '',
      '.app-c-chevron {',
      '  @include svg-mask(',
      `    '<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">' +`,
      `      '<path d="M4 6L8 10L12 6" stroke="black" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +`,
      `      '</svg>'`,
      '  );',
      '',
      '  @media (forced-colors: active) {',
      '    background-color: CanvasText;',
      '  }',
      '}',
      '',
      '<!-- Template -->',
      '<span class="app-c-icon app-c-chevron u-icon-xl" aria-hidden="true"></span>',
    ].join('\n'),
  },
  compare: {
    label: 'component and mask',
    code: [
      '<app-icon name="icon-home" class="app-c-icon u-icon-xl"></app-icon>',
      '<span class="app-c-icon app-c-chevron u-icon-xl" aria-hidden="true"></span>',
    ].join('\n'),
  },
} satisfies Record<string, Snippet>;

type SnippetKey = keyof typeof SNIPPETS;

/**
 * Every <symbol> id in icons/icon-registry.component.html, in file order. Kept by
 * hand: add a name here when you add a symbol there.
 */
const REGISTERED_ICONS: readonly string[] = [
  'icon-home',
  'icon-user',
  'icon-users',
  'icon-inbox',
  'icon-grid',
];

interface CopyState {
  /** A SnippetKey, or ICON_COPY_PREFIX + icon name for a gallery cell. */
  readonly id: string;
  readonly ok: boolean;
}

const ICON_COPY_PREFIX = 'icon:';
const COPY_RESET_MS = 2000;
const ANNOUNCE_DELAY_MS = 100;
/** Reading line for scroll-spy, below the top of the scroller (just under the 24px anchor margin). */
const SPY_LINE_PX = 48;

@Component({
  selector: 'app-icon-system',
  imports: [IconComponent, NgTemplateOutlet, RouterLink],
  templateUrl: './icon-system.html',
  styleUrl: './icon-system.scss',
})
export class IconSystem {
  /** Names for the registered icons gallery. */
  protected readonly icons = REGISTERED_ICONS;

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

      // Deep link (/demo/icon-system#sizes): jump there once, without moving focus.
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

  protected iconCopyId(name: string): string {
    return ICON_COPY_PREFIX + name;
  }

  protected copyLabel(id: string): string {
    const state = this.copyState();
    if (!state || state.id !== id) {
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

  protected copy(key: SnippetKey): Promise<void> {
    return this.writeToClipboard(key, SNIPPETS[key].code);
  }

  protected copyIcon(name: string): Promise<void> {
    return this.writeToClipboard(
      this.iconCopyId(name),
      `<app-icon name="${name}" class="app-c-icon"></app-icon>`,
    );
  }

  private async writeToClipboard(id: string, text: string): Promise<void> {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // No Clipboard API (insecure context) or permission denied.
      ok = false;
    }
    if (this.destroyed) {
      return;
    }
    this.copyState.set({ id, ok });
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
