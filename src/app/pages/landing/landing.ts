import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
// The version shown on the page comes from package.json, so it never drifts
// from the release. `module: "preserve"` implies bundler resolution, which
// enables JSON imports without a tsconfig change.
import { version } from '../../../../package.json';

type ThemeName = 'light' | 'dark';
type HeroTab = 'colors' | 'spacing' | 'font';
type CopyKey = 'hero' | 'clone';
type CopyTone = 'ok' | 'fail';

interface CopyState {
  readonly key: CopyKey;
  readonly ok: boolean;
}

/** Tab order in the hero code window; arrow keys, Home and End move through it. */
const HERO_TABS: readonly HeroTab[] = ['colors', 'spacing', 'font'];
const COPY_RESET_MS = 2000;
const ANNOUNCE_DELAY_MS = 100;
/** Same key as index.html and the main header, so the choice carries across pages. */
const THEME_STORAGE_KEY = 'stylebase-theme';

/**
 * --primary-700 in tokens/_colors.scss. The diagram's editable base value
 * starts here; any other valid colour is written to its result pane.
 */
const PRIMARY_700 = '#4338ca';

/**
 * Demo theme switch: the new canvas wipes down from the toolbar over the old
 * one. ease-in-out, because the edge moves across the screen.
 */
const WIPE_TIMING: KeyframeAnimationOptions = {
  duration: 450,
  easing: 'cubic-bezier(0.77, 0, 0.175, 1)',
  fill: 'both',
};

/** True for any value the browser accepts as a CSS colour. */
function isColor(value: string): boolean {
  const trimmed = value.trim();
  return trimmed !== '' && CSS.supports('color', trimmed);
}

@Component({
  selector: 'app-landing',
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
  imports: [RouterLink],
})
export class Landing implements OnInit, OnDestroy {
  /** Release version, read from package.json. */
  protected readonly version = version;

  /** Page theme, written to <html data-theme>. */
  protected readonly theme = signal<ThemeName>('light');

  /** Theme of the demo canvas only, applied with [attr.data-theme] on the canvas. */
  protected readonly demoTheme = signal<ThemeName>('light');

  /** Selected tab in the hero code window. */
  protected readonly heroTab = signal<HeroTab>('colors');

  /** Hovering the first reason lights the token path in the diagram. */
  protected readonly tiersLit = signal(false);

  /** Raw text of the diagram's --primary-700 field. */
  protected readonly primaryValue = signal(PRIMARY_700);

  protected readonly primaryInvalid = computed(() => !isColor(this.primaryValue()));

  protected readonly primaryEdited = computed(
    () => this.primaryValue().trim().toLowerCase() !== PRIMARY_700,
  );

  /** Written to the result pane as --primary-700; null keeps the token's own value. */
  protected readonly primaryOverride = computed(() =>
    this.primaryEdited() && !this.primaryInvalid() ? this.primaryValue().trim() : null,
  );

  /** Below lg the nav links collapse into a disclosure menu. */
  protected readonly menuOpen = signal(false);

  /** Last copy attempt, reflected on its button until the reset timer fires. */
  protected readonly copyState = signal<CopyState | null>(null);

  /** Text of the polite live region that announces copy results. */
  protected readonly liveMessage = signal('');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly menuToggle = viewChild.required<ElementRef<HTMLButtonElement>>('menuToggle');
  private readonly darkQuery = globalThis.matchMedia('(prefers-color-scheme: dark)');
  private readonly reducedMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
  private readonly onSystemThemeChange = (event: MediaQueryListEvent): void => {
    this.applyTheme(event.matches ? 'dark' : 'light', false);
  };

  private copyResetTimer: ReturnType<typeof setTimeout> | undefined;
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private destroyed = false;

  ngOnInit(): void {
    const saved = this.readSavedTheme();
    if (saved) {
      this.applyTheme(saved, false);
      return;
    }
    this.applyTheme(this.darkQuery.matches ? 'dark' : 'light', false);
    this.darkQuery.addEventListener('change', this.onSystemThemeChange);
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.darkQuery.removeEventListener('change', this.onSystemThemeChange);
    clearTimeout(this.copyResetTimer);
    clearTimeout(this.announceTimer);
  }

  /** Nav button: switches the page theme and resets the demo preview to match. */
  protected toggleTheme(): void {
    this.darkQuery.removeEventListener('change', this.onSystemThemeChange);
    this.applyTheme(this.theme() === 'light' ? 'dark' : 'light', true);
  }

  /**
   * Preview buttons: change the demo canvas only, never the page. The canvas
   * has its own view-transition-name. With motion, the new theme wipes down
   * over the old one; with reduced motion the browser's default crossfade
   * runs; without the API the change is instant.
   */
  protected setDemoTheme(theme: ThemeName): void {
    if (theme === this.demoTheme()) {
      return;
    }
    if (typeof document.startViewTransition !== 'function') {
      this.demoTheme.set(theme);
      return;
    }
    const transition = document.startViewTransition(() => {
      this.demoTheme.set(theme);
      // The new state must be in the DOM before the callback returns.
      this.cdr.detectChanges();
    });
    transition.ready.then(
      () => {
        if (!this.reducedMotion.matches) {
          this.wipeDemoCanvas();
        }
      },
      () => undefined, // Skipped by a newer transition.
    );
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  /** Escape returns focus to the menu button; a link click does not. */
  protected closeMenu(returnFocus: boolean): void {
    if (!this.menuOpen()) {
      return;
    }
    this.menuOpen.set(false);
    if (returnFocus) {
      this.menuToggle().nativeElement.focus();
    }
  }

  protected selectHeroTab(tab: HeroTab): void {
    if (tab === this.heroTab()) {
      return;
    }
    this.heroTab.set(tab);
  }

  /** Tabs pattern with automatic activation and a roving tabindex. */
  protected onHeroTabKeydown(event: KeyboardEvent): void {
    const last = HERO_TABS.length - 1;
    const current = HERO_TABS.indexOf(this.heroTab());
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
        next = current === last ? 0 : current + 1;
        break;
      case 'ArrowLeft':
        next = current === 0 ? last : current - 1;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = last;
        break;
      default:
        return;
    }
    event.preventDefault();
    const tab = HERO_TABS[next];
    this.selectHeroTab(tab);
    this.host.nativeElement.querySelector<HTMLElement>(`#hero-tab-${tab}`)?.focus();
  }

  /** Diagram field: every keystroke re-resolves the result pane. */
  protected setPrimary(value: string): void {
    this.primaryValue.set(value);
  }

  /** Restores the token's value; focus moves to the field because Reset disables itself. */
  protected resetPrimary(field: HTMLInputElement): void {
    field.value = PRIMARY_700;
    this.primaryValue.set(PRIMARY_700);
    field.focus();
  }

  protected copyLabel(key: CopyKey): string {
    const state = this.copyState();
    if (!state || state.key !== key) {
      return 'Copy';
    }
    return state.ok ? 'Copied' : 'Copy failed';
  }

  /** Drives the button colour while its label says Copied or Copy failed. */
  protected copyTone(key: CopyKey): CopyTone | null {
    const state = this.copyState();
    if (!state || state.key !== key) {
      return null;
    }
    return state.ok ? 'ok' : 'fail';
  }

  /**
   * Copies the text of the element with id `sourceId`. textContent excludes the
   * CSS "$ " prompt, so only the command itself reaches the clipboard.
   */
  protected async copy(key: CopyKey, sourceId: string): Promise<void> {
    const text = this.host.nativeElement.querySelector(`#${sourceId}`)?.textContent ?? '';
    let ok = text !== '';
    if (ok) {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // No Clipboard API (insecure context) or permission denied.
        ok = false;
      }
    }
    if (this.destroyed) {
      return;
    }
    this.copyState.set({ key, ok });
    this.announce(ok ? 'Copied' : 'Copy failed. Select the code and copy it manually.');
    clearTimeout(this.copyResetTimer);
    this.copyResetTimer = setTimeout(() => this.copyState.set(null), COPY_RESET_MS);
  }

  /**
   * Old and new canvas snapshots are clipped to complementary halves that
   * share one moving edge, so they never overlap. Script animations outrank
   * the browser's own fade animations, so opacity stays at 1 throughout.
   */
  private wipeDemoCanvas(): void {
    const root = document.documentElement;
    root.animate(
      { clipPath: ['inset(0 0 100% 0)', 'inset(0)'], opacity: [1, 1] },
      { ...WIPE_TIMING, pseudoElement: '::view-transition-new(landing-demo-canvas)' },
    );
    root.animate(
      { clipPath: ['inset(0)', 'inset(100% 0 0 0)'], opacity: [1, 1] },
      { ...WIPE_TIMING, pseudoElement: '::view-transition-old(landing-demo-canvas)' },
    );
  }

  /** Clears the live region first so a repeated message is announced again. */
  private announce(message: string): void {
    this.liveMessage.set('');
    clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(() => this.liveMessage.set(message), ANNOUNCE_DELAY_MS);
  }

  private applyTheme(theme: ThemeName, persist: boolean): void {
    this.theme.set(theme);
    this.demoTheme.set(theme);
    document.documentElement.dataset['theme'] = theme;
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch {
        // Storage unavailable: the choice lasts for this visit only.
      }
    }
  }

  private readSavedTheme(): ThemeName | null {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' || saved === 'light' ? saved : null;
    } catch {
      return null;
    }
  }
}
