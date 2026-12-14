import { _IdGenerator } from '@angular/cdk/a11y';
import { CdkConnectedOverlay, CdkOverlayOrigin, type ConnectedPosition } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { LgGlass } from '../directives/glass';
import { LgPress } from '../directives/press';
import type { LgOption } from './option';

const POSITIONS: ConnectedPosition[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 6 },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -6 },
  { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 6 },
  { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom', offsetY: -6 },
];

/**
 * A glass capsule that opens a glass list of options in an overlay. Focus
 * stays on the capsule; the arrow keys, Home, End and typing move through the
 * list, Enter or Space chooses and Escape closes.
 *
 * ```html
 * <lg-select label="Department" [options]="departments" [(value)]="department" />
 * ```
 */
@Component({
  selector: 'lg-select',
  imports: [LgGlass, LgPress, CdkConnectedOverlay, CdkOverlayOrigin],
  template: `
    <button
      #trigger
      #origin="cdkOverlayOrigin"
      lgGlass
      lgPress
      cdkOverlayOrigin
      type="button"
      role="combobox"
      class="lg-button lg-select"
      aria-haspopup="listbox"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="open() ? listId : null"
      [attr.aria-activedescendant]="open() && active() >= 0 ? listId + '-' + active() : null"
      [attr.aria-labelledby]="labelId + ' ' + valueId"
      [disabled]="disabled()"
      (click)="toggle()"
      (keydown)="key($event)"
      (keyup)="keyup($event)"
    >
      <span class="lg-visually-hidden" [id]="labelId">{{ label() }}</span>
      <span class="lg-select-value" [id]="valueId" [attr.data-placeholder]="selected() ? null : ''">
        {{ selected()?.label ?? (placeholder() || label()) }}
      </span>
      <svg class="lg-select-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m4.5 6.25 3.5 3.5 3.5-3.5" />
      </svg>
    </button>
    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="origin"
      [cdkConnectedOverlayOpen]="open()"
      [cdkConnectedOverlayPositions]="positions"
      [cdkConnectedOverlayMinWidth]="width()"
      [cdkConnectedOverlayViewportMargin]="8"
      cdkConnectedOverlayPanelClass="lg-select-pane"
      (overlayOutsideClick)="open.set(false)"
      (detach)="open.set(false)"
    >
      <div
        #menu
        lgGlass
        [lgGlassBend]="false"
        class="lg-menu"
        role="listbox"
        [id]="listId"
        [attr.aria-labelledby]="labelId"
        (mousedown)="$event.preventDefault()"
      >
        @for (option of options(); track option.value; let i = $index) {
          <div
            role="option"
            class="lg-menu-option"
            [id]="listId + '-' + i"
            [attr.aria-selected]="i === index()"
            [attr.aria-disabled]="option.disabled || null"
            [attr.data-active]="i === active() ? '' : null"
            (pointermove)="option.disabled || active.set(i)"
            (click)="choose(i)"
          >
            <svg class="lg-menu-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
            <span>{{ option.label }}</span>
          </div>
        }
      </div>
    </ng-template>
  `,
  host: { class: 'lg-select-host' },
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LgSelect<T = string> {
  readonly options = input<readonly LgOption<T>[]>([]);
  readonly value = model<T>();
  /** The accessible name, also shown while nothing is chosen. */
  readonly label = input.required<string>();
  readonly placeholder = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly open = signal(false);
  protected readonly active = signal(-1);
  protected readonly width = signal(0);
  protected readonly positions = POSITIONS;
  protected readonly listId = inject(_IdGenerator).getId('lg-select-');
  protected readonly labelId = `${this.listId}-label`;
  protected readonly valueId = `${this.listId}-value`;

  protected readonly index = computed(() => this.options().findIndex((option) => Object.is(option.value, this.value())));
  protected readonly selected = computed(() => this.options()[this.index()]);

  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly menu = viewChild<ElementRef<HTMLElement>>('menu');
  /** Space activates a button on keyup, which would reopen the list it just closed. */
  private spaceHandled = false;
  private typed = '';
  private typedAt = 0;

  protected toggle(): void {
    if (this.open()) this.open.set(false);
    else this.show(this.index());
  }

  protected choose(index: number): void {
    const option = this.options()[index];
    if (!option || option.disabled) return;
    this.value.set(option.value);
    this.open.set(false);
  }

  protected key(event: KeyboardEvent): void {
    const open = this.open();
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        if (!open || event.altKey) {
          if (!open) this.show(this.index() >= 0 ? this.index() : event.key === 'ArrowUp' ? this.last() : this.first());
          else if (event.key === 'ArrowUp') this.choose(this.active());
          return;
        }
        this.activate(this.step(this.active(), event.key === 'ArrowDown' ? 1 : -1));
        return;
      case 'Home':
      case 'End':
        if (!open) return;
        event.preventDefault();
        this.activate(event.key === 'Home' ? this.first() : this.last());
        return;
      case 'Enter':
      case ' ':
        if (!open) return;
        event.preventDefault();
        this.spaceHandled = event.key === ' ';
        if (event.key === ' ' && this.typed && performance.now() - this.typedAt < 500) {
          this.typeahead(' ');
          return;
        }
        this.choose(this.active());
        return;
      case 'Tab':
        if (open) this.open.set(false);
        return;
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      if (!open) this.show(this.index());
      this.typeahead(event.key);
    }
  }

  protected keyup(event: KeyboardEvent): void {
    if (event.key === ' ' && this.spaceHandled) event.preventDefault();
    this.spaceHandled = false;
  }

  private show(active: number): void {
    this.width.set(this.trigger().nativeElement.getBoundingClientRect().width);
    this.active.set(active >= 0 ? active : this.first());
    this.open.set(true);
    requestAnimationFrame(() => this.reveal());
  }

  private activate(index: number): void {
    if (index < 0) return;
    this.active.set(index);
    this.reveal();
  }

  private reveal(): void {
    this.menu()?.nativeElement.querySelector(`#${this.listId}-${this.active()}`)?.scrollIntoView({ block: 'nearest' });
  }

  private typeahead(char: string): void {
    const now = performance.now();
    this.typed = now - this.typedAt < 500 ? this.typed + char.toLowerCase() : char.toLowerCase();
    this.typedAt = now;
    const options = this.options();
    const start = this.typed.length === 1 ? this.active() + 1 : Math.max(0, this.active());
    for (let offset = 0; offset < options.length; offset++) {
      const i = (start + offset) % options.length;
      if (!options[i].disabled && options[i].label.toLowerCase().startsWith(this.typed)) {
        this.activate(i);
        return;
      }
    }
  }

  private step(from: number, by: 1 | -1): number {
    const options = this.options();
    for (let i = from + by; i >= 0 && i < options.length; i += by) if (!options[i].disabled) return i;
    return from;
  }

  private first(): number {
    return this.step(-1, 1);
  }

  private last(): number {
    return this.step(this.options().length, -1);
  }
}
