import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject, signal } from '@angular/core';

const KEY = 'ng-liquid-glass-demo-theme';

/**
 * The demo's light and dark theme. `?theme=dark` or `?theme=light` in the
 * address wins, then the last choice, then the system setting.
 */
@Injectable({ providedIn: 'root' })
export class Theme {
  private readonly document = inject(DOCUMENT);
  readonly dark = signal(this.initial());

  constructor() {
    effect(() => {
      const theme = this.dark() ? 'dark' : 'light';
      this.document.documentElement.dataset['theme'] = theme;
      try {
        this.document.defaultView?.localStorage.setItem(KEY, theme);
      } catch {
        // Storage can be blocked; the theme still works for this visit.
      }
    });
  }

  private initial(): boolean {
    const view = this.document.defaultView;
    if (!view) return false;
    let asked = new URLSearchParams(view.location.search).get('theme');
    try {
      asked ??= view.localStorage.getItem(KEY);
    } catch {
      // Ignore blocked storage.
    }
    if (asked === 'dark' || asked === 'light') return asked === 'dark';
    return view.matchMedia('(prefers-color-scheme: dark)').matches;
  }
}
