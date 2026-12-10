import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';

type ThemeName = 'light' | 'dark';

/** Same key as index.html and the landing page, so the choice carries across pages. */
const THEME_STORAGE_KEY = 'stylebase-theme';

@Component({
  selector: 'app-main-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './main-header.html',
  styleUrl: './main-header.scss',
})
export class MainHeader implements OnInit, OnDestroy {
  /** Full-width inner row (sidebar routes) instead of the 1280px page container. */
  readonly wide = input(false);

  protected readonly theme = signal<ThemeName>('light');

  /** Below lg the nav links collapse into a disclosure menu. */
  protected readonly menuOpen = signal(false);

  private readonly menuToggle = viewChild.required<ElementRef<HTMLButtonElement>>('menuToggle');
  private readonly darkQuery = globalThis.matchMedia('(prefers-color-scheme: dark)');
  private readonly onSystemThemeChange = (e: MediaQueryListEvent): void => {
    this.applyTheme(e.matches ? 'dark' : 'light', false);
  };

  constructor() {
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.menuOpen.set(false));
  }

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
    this.darkQuery.removeEventListener('change', this.onSystemThemeChange);
  }

  protected toggleTheme(): void {
    this.darkQuery.removeEventListener('change', this.onSystemThemeChange);
    this.applyTheme(this.theme() === 'light' ? 'dark' : 'light', true);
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

  private applyTheme(theme: ThemeName, persist: boolean): void {
    this.theme.set(theme);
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
