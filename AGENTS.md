# ng-liquid-glass: notes for coding agents

Angular 22 liquid glass components in the manner of Apple's iOS 26 and later,
ported from [glisse](https://github.com/0kzh/glisse) (MIT). Standalone,
signals, zoneless, SSR-safe. Every public name uses the `lg` prefix.

Reach for a ready component before building one from the directives. Every
component below already follows the rules, so a page made of them looks and
moves like iOS without further styling.

## Which component for which job

| You need | Use |
| --- | --- |
| A tab bar at the bottom of a screen | `lg-tab-bar`, with a round `lg-button icon` inside for search |
| Related toolbar actions (Undo and Redo, Share and Favorite) | `lg-button-group` holding `lg-button icon`s |
| A single action | `lg-button` (`variant="filled"` for the primary one) |
| A round icon button | `lg-button icon` with an `aria-label`; `size="large"` for 48px |
| Light and dark mode | `lg-theme-toggle [(dark)]` (it sets `data-theme` itself) |
| A short confirmation | `inject(LgToaster).show('Saved')` and one `<lg-toast />` |
| On or off | `lg-switch` |
| A number in a range | `lg-slider` |
| Two to five exclusive choices | `lg-segment` |
| A choice from a longer list | `lg-select` |
| Search | `lg-search-field` |
| A custom glass surface | `[lgGlass]`, plus `[lgPress]` if it can be pressed |
| Rows and cards that repeat | the `lg-pane` class |

## Rules

Follow these when using or changing the library.

1. Two layers. Content (photos, lists, text) is at the bottom; glass controls
   float above it. Glass is for controls and navigation, never for content.
2. Real glass (`lgGlass`) goes on a few surfaces only: a sticky bar, a floating
   button, a tab bar, a toast, an open menu. Repeated surfaces such as list rows
   and cards use the `lg-pane` class, which has no backdrop filter.
3. Never nest backdrop filters. Glass inside glass already gets an opaque
   fill; don't override it. `lg-button-group` is the one exception, made on
   purpose: its buttons go clear and share the group's glass.
4. Selection moves as a glass bubble. When a thumb or pill is pressed, dragged
   or sent to a new choice, it swells past its size like a drop of water,
   turns half clear (a lens over what is under it), travels, then lands and
   turns solid. The switch, slider, segment and tab bar all do this; any new
   selection control must do the same, with `createLift` from `core` or the
   segment's `data-held` styles.
5. A pill or thumb can always be dragged as well as tapped, and lands on the
   nearest choice. A dragged thumb stops at the ends of its track.
6. Concentric corners. An inner shape's radius is the outer radius minus the
   gap between them. Capsules (`border-radius: 999px` or half the height) for
   controls.
7. Group related icon actions in one `lg-button-group`; don't mix text and
   icon buttons in a group. Put search in its own round button at the trailing
   end of a tab bar.
8. Keep `--lg-blur` at `8px` or less, and never animate or transition
   `backdrop-filter`.
9. Hover and press animate only `transform` (including `scale`) and
   `opacity`. Shadows that change on hover are pre-drawn on `::after` and
   faded in with `opacity`.
10. `will-change` goes on the sticky glass bar only.
11. The dark theme is charcoal glass with the rim off (`--lg-rim-shine: 0`)
    and a thin top highlight (`--lg-sheen`).
12. Press springs are soft (`SOFT_PRESS`); `GLISSE_PRESS` is the quicker
    original.
13. The refracted edge works only in Chrome and Edge. Don't add a fallback;
    other browsers show frost and rim.
14. Touch the DOM only in the browser: guard with `isPlatformBrowser` and do
    the work in `ngAfterViewInit` or an effect, never directly in a
    constructor.
15. Accessibility: every control has an accessible name, works from the
    keyboard, shows a focus ring and keeps text at 4.5:1 contrast. Icon-only
    buttons, tab bars and button groups require `aria-label`.
16. `prefers-reduced-motion: reduce` turns transitions, animations, springs
    and the bubble's hop off.
17. There is no `data-glisse-backdrop` attribute in markup; don't add one.

Turn the bend off (`[bend]="false"` on components, `[lgGlassBend]="false"` on
the directive) on large glass over scrolling content: on 2x screens it
measured about 30 FPS with the bend and full frame rate without it.

## Setup

- Stylesheet: `node_modules/ng-liquid-glass/styles/ng-liquid-glass.css` in
  `angular.json` `styles`, or `@import "ng-liquid-glass/styles/ng-liquid-glass.css";`.
- Theme: `data-theme="light" | "dark"` on `<html>` (or `lg-theme-toggle`);
  without it the theme follows `prefers-color-scheme`.
- Peer dependencies: `@angular/core`, `@angular/common`, `@angular/cdk` 22.3+.

## A screen, end to end

```ts
import { Component, inject, signal } from '@angular/core';
import { LgButton, LgButtonGroup, LgTabBar, LgThemeToggle, LgToast, LgToaster, type LgOption } from 'ng-liquid-glass';

@Component({
  selector: 'app-home',
  imports: [LgButton, LgButtonGroup, LgTabBar, LgThemeToggle, LgToast],
  template: `
    <header>
      <lg-theme-toggle [(dark)]="dark" />
      <lg-button-group aria-label="Edit">
        <lg-button icon aria-label="Undo" (click)="toast.show('Undone')"><svg>…</svg></lg-button>
        <lg-button icon aria-label="Redo" (click)="toast.show('Redone')"><svg>…</svg></lg-button>
      </lg-button-group>
    </header>
    <main>…content…</main>
    <lg-tab-bar [options]="tabs" [(value)]="tab" aria-label="Sections">
      <lg-button icon aria-label="Search"><svg>…</svg></lg-button>
    </lg-tab-bar>
    <lg-toast />
  `,
})
export class Home {
  protected readonly toast = inject(LgToaster);
  protected readonly dark = signal(false);
  protected readonly tab = signal<string | undefined>('home');
  protected readonly tabs: LgOption[] = [
    { value: 'home', label: 'Home', icon: 'M4 11 12 4l8 7v9h-5v-6H9v6H4Z' },
    { value: 'saved', label: 'Saved', icon: 'M6 4h12v17l-6-4-6 4Z' },
  ];
}
```

## API

Import from `ng-liquid-glass`.

| Name | Selector | Inputs and outputs |
| --- | --- | --- |
| `LgGlass` | `[lgGlass]` | `lgGlassBend` (default `true`, can change). Exported as `lgGlass`; `refit()` |
| `LgPress` | `[lgPress]` | `lgPressFeel: PressFeels` (default `SOFT_PRESS`, can change) |
| `LgButton` | `lg-button` | `variant: 'glass' \| 'filled'`, `size: 'small' \| 'regular' \| 'large'`, `tint`, `icon`, `destructive`, `disabled`, `type`, `pressed`, `bend`, `aria-label` (required with `icon`) |
| `LgButtonGroup` | `lg-button-group` | `aria-label` (required), `bend` |
| `LgTabBar<T>` | `lg-tab-bar` | `options: LgOption<T>[]` (with `icon`), `[(value)]`, `disabled`, `bend`, `aria-label` (required); projects an accessory button |
| `LgThemeToggle` | `lg-theme-toggle` | `[(dark)]`, `apply` (default `true`), `aria-label` (default `Dark theme`) |
| `LgToast` | `lg-toast` | `message` (optional; otherwise shows `LgToaster`'s) |
| `LgToaster` | service | `show(message, duration = 2800)`, `clear()`, `message` signal |
| `LgSwitch` | `lg-switch` | `[(checked)]`, `disabled`, `aria-label`, `aria-labelledby` |
| `LgSlider` | `lg-slider` | `[(value)]`, `min`, `max`, `step`, `disabled`, `aria-label`, `aria-labelledby`, `valueText` |
| `LgSearchField` | `lg-search-field` | `[(value)]`, `placeholder`, `disabled`, `name`, `aria-label`, `clearLabel`; `focus()` |
| `LgSegment<T>` | `lg-segment` | `options: LgOption<T>[]`, `[(value)]`, `disabled`, `bend`, `aria-label`, `aria-labelledby` |
| `LgSelect<T>` | `lg-select` | `options: LgOption<T>[]`, `[(value)]`, `label` (required), `placeholder`, `disabled`; `open` signal |

`LgOption<T> = { value: T; label: string; disabled?: boolean; icon?: string }`.
`icon` is SVG path data in a 24 by 24 box, stroked; `lg-segment` and
`lg-tab-bar` draw it above the label.

CSS classes: `lg-glass` (added by `lgGlass`), `lg-pane` (fake glass; on `a` or
`button` it lifts on hover), `lg-visually-hidden`.

Lower-level helpers from `core` are exported too (`createSpring`,
`createLift`, `attachPress`, `createLens`, `refract`, `paintRim`, and others).
Prefer the components.

## Customising

Change look through CSS variables (`--lg-glass`, `--lg-blur`, `--lg-fill`,
`--lg-accent`, `--lg-on`, `--lg-pane`, `--lg-segment-height`, …); see the
README for the full list. After changing glass variables at runtime, call
`refit()`.

## Workspace

- `projects/ng-liquid-glass`: the library. Styles are in
  `src/styles/ng-liquid-glass.css`.
- `projects/demo`: the demo app (`npm start`), English by default, Turkish with
  `?lang=tr`.
- `npm run build` builds the library into `dist/ng-liquid-glass`.
