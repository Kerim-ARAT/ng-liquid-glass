import { Injectable, effect, signal } from '@angular/core';

/** The light and dark theme, shared by both demo pages. */
@Injectable({ providedIn: 'root' })
export class Theme {
  readonly dark = signal(matchMedia('(prefers-color-scheme: dark)').matches);

  constructor() {
    effect(() => {
      document.documentElement.dataset['theme'] = this.dark() ? 'dark' : 'light';
    });
  }
}
