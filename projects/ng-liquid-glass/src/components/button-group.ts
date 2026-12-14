import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { LgGlass } from '../directives/glass';

/**
 * Buttons that share one glass capsule, the way iOS groups related toolbar
 * actions (Undo and Redo, or Share and Favorite). Put `lg-button`s inside;
 * they drop their own glass and use the group's. Don't mix text and icon
 * buttons in one group.
 *
 * ```html
 * <lg-button-group aria-label="Edit">
 *   <lg-button icon aria-label="Undo"><svg>…</svg></lg-button>
 *   <lg-button icon aria-label="Redo"><svg>…</svg></lg-button>
 * </lg-button-group>
 * ```
 */
@Component({
  selector: 'lg-button-group',
  template: '<ng-content />',
  hostDirectives: [{ directive: LgGlass, inputs: ['lgGlassBend: bend'] }],
  host: { class: 'lg-button-group', role: 'group', '[attr.aria-label]': 'ariaLabel()' },
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LgButtonGroup {
  /** Names the group for screen readers. */
  readonly ariaLabel = input.required<string>({ alias: 'aria-label' });
}
