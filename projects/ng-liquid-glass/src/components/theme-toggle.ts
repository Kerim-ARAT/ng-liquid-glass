import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  ViewEncapsulation,
  booleanAttribute,
  effect,
  inject,
  input,
  model,
} from '@angular/core';
import { LgGlass } from '../directives/glass';
import { LgSwitch } from './switch';

/**
 * A glass capsule with a sun, a switch and a moon. It sets `data-theme` on
 * `<html>` to `light` or `dark` unless `apply` is false, so binding `dark` is
 * all a page needs.
 *
 * ```html
 * <lg-theme-toggle [(dark)]="dark" />
 * ```
 */
@Component({
  selector: 'lg-theme-toggle',
  imports: [LgGlass, LgSwitch],
  template: `
    <div lgGlass class="lg-theme-toggle">
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="3.2" fill="currentColor" />
        <path
          d="M10 2.4v1.7M10 15.9v1.7M2.4 10h1.7M15.9 10h1.7M4.6 4.6l1.2 1.2M14.2 14.2l1.2 1.2M4.6 15.4l1.2-1.2M14.2 5.8l1.2-1.2"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
        />
      </svg>
      <lg-switch [(checked)]="dark" [aria-label]="ariaLabel()" />
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16.5 12.5A7 7 0 0 1 7.5 3.5a7 7 0 1 0 9 9Z" fill="currentColor" /></svg>
    </div>
  `,
  host: { class: 'lg-theme-toggle-host', '[attr.aria-label]': 'null' },
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LgThemeToggle {
  readonly dark = model(false);
  /** The switch's accessible name. */
  readonly ariaLabel = input('Dark theme', { alias: 'aria-label' });
  /** Whether it sets `data-theme` on `<html>` itself. */
  readonly apply = input(true, { transform: booleanAttribute });

  constructor() {
    const root = inject(DOCUMENT).documentElement;
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    effect(() => {
      const theme = this.dark() ? 'dark' : 'light';
      if (browser && this.apply()) root.dataset['theme'] = theme;
    });
  }
}
