import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, input, model } from '@angular/core';
import type { LgOption } from './option';
import { LgSegment } from './segment';

/**
 * A floating tab bar, as in iOS 26 and later: icons over labels on one glass
 * capsule. Press any tab and drag; the selection lifts into a glass bubble,
 * follows the pointer and lands on the nearest tab. Project a round
 * `lg-button icon` after it for an accessory such as search; it grows to the
 * bar's height.
 *
 * ```html
 * <lg-tab-bar [options]="tabs" [(value)]="tab" aria-label="Sections">
 *   <lg-button icon aria-label="Search"><svg>…</svg></lg-button>
 * </lg-tab-bar>
 * ```
 *
 * Each option's `icon` is SVG path data in a 24 by 24 box.
 */
@Component({
  selector: 'lg-tab-bar',
  imports: [LgSegment],
  template: `
    <lg-segment
      class="lg-tab-bar"
      [options]="options()"
      [value]="value()"
      (valueChange)="value.set($event)"
      [disabled]="disabled()"
      [bend]="bend()"
      [aria-label]="ariaLabel()"
    />
    <ng-content />
  `,
  host: { class: 'lg-tab-bar-host', '[attr.aria-label]': 'null' },
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LgTabBar<T = string> {
  readonly options = input.required<readonly LgOption<T>[]>();
  readonly value = model<T>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Whether the bar's edge bends the backdrop; see `lgGlassBend`. */
  readonly bend = input(true, { transform: booleanAttribute });
  /** Names the tab bar for screen readers. */
  readonly ariaLabel = input.required<string>({ alias: 'aria-label' });
}
