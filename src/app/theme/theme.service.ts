import { Injectable, signal } from '@angular/core';

export type ThemeName = 'light' | 'dark';

/** Same key as the inline script in index.html, which sets the theme before first paint. */
const THEME_STORAGE_KEY = 'stylebase-theme';

/**
 * Page theme, written to <html data-theme>. Follows the system preference until
 * the user picks a theme; the choice is then saved and wins.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly current = signal<ThemeName>('light');
  readonly theme = this.current.asReadonly();

  private readonly darkQuery = globalThis.matchMedia('(prefers-color-scheme: dark)');
  private readonly onSystemThemeChange = (event: MediaQueryListEvent): void => {
    this.apply(event.matches ? 'dark' : 'light');
  };

  constructor() {
    const saved = this.readSaved();
    if (saved) {
      this.apply(saved);
      return;
    }
    this.apply(this.darkQuery.matches ? 'dark' : 'light');
    this.darkQuery.addEventListener('change', this.onSystemThemeChange);
  }

  toggle(): void {
    this.darkQuery.removeEventListener('change', this.onSystemThemeChange);
    const next = this.current() === 'light' ? 'dark' : 'light';
    this.apply(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage unavailable: the choice lasts for this visit only.
    }
  }

  private apply(theme: ThemeName): void {
    this.current.set(theme);
    document.documentElement.dataset['theme'] = theme;
  }

  private readSaved(): ThemeName | null {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' || saved === 'light' ? saved : null;
    } catch {
      return null;
    }
  }
}
