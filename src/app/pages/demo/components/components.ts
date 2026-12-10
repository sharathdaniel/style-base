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

type Alignment = 'left' | 'center' | 'right';
type CalendarView = 'day' | 'week' | 'month';

interface Snippet {
  /** Completes the copy button's accessible name: "Copy <label> markup". */
  readonly label: string;
  /** Shown in the class strip and written to the clipboard verbatim. */
  readonly code: string;
}

/** Markup for each card's class strip: one entry per strip, shown and copied as-is. */
const SNIPPETS = {
  buttonMatrix: {
    label: 'button',
    code: '<button type="button" class="app-c-btn app-c-btn-primary app-c-btn-md">Save</button>',
  },
  buttonStates: {
    label: 'button states',
    code: [
      '<button type="button" class="app-c-btn app-c-btn-primary">Default size</button>',
      '<a class="app-c-btn app-c-btn-secondary" role="link" aria-disabled="true">Disabled link</a>',
      '<button type="button" class="app-c-btn app-c-btn-primary" aria-busy="true">Saving…</button>',
    ].join('\n'),
  },
  buttonIcons: {
    label: 'icon and label button',
    code: [
      '<button type="button" class="app-c-btn app-c-btn-primary app-c-btn-md">',
      '  <app-icon name="icon-home" class="app-c-icon"></app-icon>',
      '  Home',
      '</button>',
    ].join('\n'),
  },
  buttonLongLabel: {
    label: 'truncating button',
    code: [
      '<button type="button" class="app-c-btn app-c-btn-secondary" title="Save and continue editing this draft">',
      '  <span class="app-c-btn-label">Save and continue editing this draft</span>',
      '</button>',
    ].join('\n'),
  },
  iconButtons: {
    label: 'icon button',
    code: [
      '<button type="button" class="app-c-btn app-c-btn-primary app-c-btn-icon-md" aria-label="Home">',
      '  <app-icon name="icon-home" class="app-c-icon"></app-icon>',
      '</button>',
    ].join('\n'),
  },
  buttonGroup: {
    label: 'button group',
    code: [
      '<div class="app-c-btn-group" role="group" aria-label="Text alignment">',
      '  <button type="button" class="app-c-btn app-c-btn-secondary app-c-btn-sm" aria-pressed="true">Left</button>',
      '  <button type="button" class="app-c-btn app-c-btn-secondary app-c-btn-sm" aria-pressed="false">Center</button>',
      '  <button type="button" class="app-c-btn app-c-btn-secondary app-c-btn-sm" aria-pressed="false">Right</button>',
      '</div>',
    ].join('\n'),
  },
  textField: {
    label: 'text field',
    code: [
      '<div class="u-d-flex u-flex-dir-col u-gap-1">',
      '  <label class="app-c-field-label" for="display-name">Display name</label>',
      '  <input id="display-name" type="text" class="app-c-textfield" aria-describedby="display-name-help" />',
      '  <p id="display-name-help" class="app-c-helper-text">Shown on your public profile.</p>',
      '</div>',
    ].join('\n'),
  },
  textFieldSize: {
    label: 'large text field',
    code: [
      '<label class="app-c-field-label" for="city">City</label>',
      '<input id="city" type="text" class="app-c-textfield app-c-textfield-lg" />',
    ].join('\n'),
  },
  textFieldError: {
    label: 'text field error',
    code: [
      '<label class="app-c-field-label" for="email">Email</label>',
      '<input id="email" type="email" class="app-c-textfield" aria-invalid="true" aria-describedby="email-error" />',
      '<p id="email-error" class="app-c-helper-text app-c-helper-text-error">Enter an email address.</p>',
    ].join('\n'),
  },
  textarea: {
    label: 'textarea',
    code: [
      '<label class="app-c-field-label" for="message">Message</label>',
      '<textarea id="message" class="app-c-textfield app-c-textarea" rows="3"></textarea>',
    ].join('\n'),
  },
  inputGroup: {
    label: 'input group',
    code: [
      '<div class="app-c-input-group" role="group" aria-label="Search">',
      '  <input type="text" class="app-c-textfield app-c-textfield-md" placeholder="Search…" aria-label="Search" />',
      '  <button type="button" class="app-c-btn app-c-btn-primary app-c-btn-md">Search</button>',
      '</div>',
    ].join('\n'),
  },
  checkbox: {
    label: 'checkbox',
    code: [
      '<label class="app-c-checkbox">',
      '  <input type="checkbox" />',
      '  <span class="app-c-checkbox-text">Remember me</span>',
      '</label>',
    ].join('\n'),
  },
  checkboxError: {
    label: 'checkbox error',
    code: [
      '<label class="app-c-checkbox">',
      '  <input type="checkbox" aria-invalid="true" aria-describedby="terms-error" />',
      '  <span class="app-c-checkbox-text">I accept the terms</span>',
      '</label>',
      '<p id="terms-error" class="app-c-helper-text app-c-helper-text-error">Accept the terms to continue.</p>',
    ].join('\n'),
  },
  radio: {
    label: 'radio group',
    code: [
      '<div role="radiogroup" aria-labelledby="speed-label">',
      '  <span id="speed-label" class="app-c-field-label">Delivery speed</span>',
      '  <label class="app-c-radio">',
      '    <input type="radio" name="speed" value="standard" checked />',
      '    <span class="app-c-radio-text">Standard</span>',
      '  </label>',
      '</div>',
    ].join('\n'),
  },
  radioError: {
    label: 'radio error',
    code: [
      '<div role="radiogroup" aria-labelledby="plan-label" aria-describedby="plan-error">',
      '  <span id="plan-label" class="app-c-field-label">Billing plan</span>',
      '  <label class="app-c-radio">',
      '    <input type="radio" name="plan" value="monthly" aria-invalid="true" />',
      '    <span class="app-c-radio-text">Monthly</span>',
      '  </label>',
      '</div>',
      '<p id="plan-error" class="app-c-helper-text app-c-helper-text-error">Choose a billing plan to continue.</p>',
    ].join('\n'),
  },
  toggle: {
    label: 'toggle',
    code: [
      '<label class="app-c-toggle">',
      '  <input type="checkbox" role="switch" />',
      '  <span class="app-c-toggle-text">Email updates</span>',
      '</label>',
    ].join('\n'),
  },
  badge: {
    label: 'badge',
    code: '<span class="app-c-badge app-c-badge-success">Success</span>',
  },
  badgeLongLabel: {
    label: 'truncating badge',
    code: '<span class="app-c-badge app-c-badge-info" title="Awaiting review by the finance team">Awaiting review by the finance team</span>',
  },
} satisfies Record<string, Snippet>;

type SnippetKey = keyof typeof SNIPPETS;

interface CopyState {
  readonly key: SnippetKey;
  readonly ok: boolean;
}

const COPY_RESET_MS = 2000;
const ANNOUNCE_DELAY_MS = 100;

@Component({
  selector: 'app-components',
  imports: [IconComponent, NgTemplateOutlet, RouterLink],
  templateUrl: './components.html',
  styleUrl: './components.scss',
})
export class Components {
  /** Selected options of the two live button groups. */
  protected readonly alignment = signal<Alignment>('left');
  protected readonly calendarView = signal<CalendarView>('week');

  /** Composed example: false once any field changes, true again on save. */
  protected readonly settingsSaved = signal(true);

  /** Id of the indexed section in view, for aria-current in the index. */
  protected readonly activeId = signal<string | null>(null);

  /** Last copy attempt, reflected on its button until the reset timer fires. */
  protected readonly copyState = signal<CopyState | null>(null);

  /** Text of the polite live region that announces copy results. */
  protected readonly liveMessage = signal('');

  private readonly route = inject(ActivatedRoute);
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');
  private readonly endMarker = viewChild.required<ElementRef<HTMLElement>>('endMarker');

  private spyObserver: IntersectionObserver | null = null;
  private endObserver: IntersectionObserver | null = null;
  private copyResetTimer: ReturnType<typeof setTimeout> | undefined;
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.spyObserver?.disconnect();
      this.endObserver?.disconnect();
      clearTimeout(this.copyResetTimer);
      clearTimeout(this.announceTimer);
    });

    afterNextRender(() => {
      this.observeSections();

      // Deep link (/demo/components#radio): jump there once, without moving focus.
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

  protected saveSettings(event: Event): void {
    event.preventDefault();
    this.settingsSaved.set(true);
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
   * with each group before its components. The current one is the last
   * section crossing a band over the top 35% of the scroller. At the bottom
   * of the page the last section wins, even when its top cannot reach the band.
   */
  private observeSections(): void {
    if (typeof IntersectionObserver === 'undefined') {
      return;
    }
    const root = this.scroller().nativeElement;
    const sections = Array.from(root.querySelectorAll<HTMLElement>('[data-spy]'));
    if (sections.length === 0) {
      return;
    }
    const visible = new Set<Element>();
    let atEnd = false;

    const update = (): void => {
      if (atEnd) {
        this.activeId.set(sections[sections.length - 1].id);
        return;
      }
      for (let i = sections.length - 1; i >= 0; i--) {
        if (visible.has(sections[i])) {
          this.activeId.set(sections[i].id);
          return;
        }
      }
      // Nothing in the band: above the first section clear the marker;
      // otherwise keep the last value.
      if (sections[0].getBoundingClientRect().top > root.getBoundingClientRect().top) {
        this.activeId.set(null);
      }
    };

    this.spyObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visible.add(entry.target);
          } else {
            visible.delete(entry.target);
          }
        }
        update();
      },
      { root, rootMargin: '0px 0px -65% 0px' },
    );
    for (const section of sections) {
      this.spyObserver.observe(section);
    }

    this.endObserver = new IntersectionObserver(
      (entries) => {
        atEnd = entries[entries.length - 1].isIntersecting;
        update();
      },
      { root },
    );
    this.endObserver.observe(this.endMarker().nativeElement);
  }
}
