# ng-liquid-glass: notes for coding agents

Angular 22 liquid glass components, ported from
[glisse](https://github.com/0kzh/glisse) (MIT). Standalone, signals, zoneless,
SSR-safe. Every public name uses the `lg` prefix.

## Rules

Follow these when using or changing the library.

1. There is no `data-glisse-backdrop` attribute; don't add one.
2. Real glass (`lgGlass`) goes on a few surfaces only: a sticky bar, a floating
   button, a toast, an open menu. Repeated surfaces such as list rows and cards
   use the `lg-pane` class, which has no backdrop filter.
3. Never nest backdrop filters. Glass inside glass already gets an opaque
   fill; don't override it.
4. Keep `--lg-blur` at `8px` or less, and never animate or transition
   `backdrop-filter`.
5. Hover and press animate only `transform` and `opacity`. Shadows that change
   on hover are pre-drawn on `::after` and faded in with `opacity`.
6. `will-change` goes on the sticky glass bar only.
7. The dark theme is charcoal glass with the rim off (`--lg-rim-shine: 0`).
8. Press springs are soft (`SOFT_PRESS`); `GLISSE_PRESS` is the quicker
   original.
9. The refracted edge works only in Chrome and Edge. Don't add a fallback;
   other browsers show frost and rim.
10. Touch the DOM only in the browser: guard with `isPlatformBrowser` and do
    the work in `ngAfterViewInit`, never in constructors.
11. Accessibility: every control has an accessible name, works from the
    keyboard, shows a focus ring and keeps text at 4.5:1 contrast.
12. `prefers-reduced-motion: reduce` turns transitions, animations and springs
    off.

Turn the bend off (`[lgGlassBend]="false"`) on large glass over scrolling
content: on 2x screens it measured about 30 FPS with the bend and full frame
rate without it.

## Setup

- Stylesheet: `node_modules/ng-liquid-glass/styles/ng-liquid-glass.css` in
  `angular.json` `styles`, or `@import "ng-liquid-glass/styles/ng-liquid-glass.css";`.
- Theme: `data-theme="light" | "dark"` on `<html>`; without it the theme
  follows `prefers-color-scheme`.
- Peer dependencies: `@angular/core`, `@angular/common`, `@angular/cdk` 22.3+.

## API

Import from `ng-liquid-glass`.

| Name | Selector | Inputs and outputs |
| --- | --- | --- |
| `LgGlass` | `[lgGlass]` | `lgGlassBend` (default `true`). Exported as `lgGlass`; `refit()` |
| `LgPress` | `[lgPress]` | `lgPressFeel: PressFeels` (default `SOFT_PRESS`) |
| `LgButton` | `lg-button` | `variant: 'glass' \| 'filled'`, `tint`, `icon`, `destructive`, `disabled`, `type`, `pressed`, `aria-label` (required with `icon`) |
| `LgSwitch` | `lg-switch` | `[(checked)]`, `disabled`, `aria-label`, `aria-labelledby` |
| `LgSlider` | `lg-slider` | `[(value)]`, `min`, `max`, `step`, `disabled`, `aria-label`, `aria-labelledby`, `valueText` |
| `LgSearchField` | `lg-search-field` | `[(value)]`, `placeholder`, `disabled`, `name`, `aria-label`, `clearLabel`; `focus()` |
| `LgSegment<T>` | `lg-segment` | `options: LgOption<T>[]`, `[(value)]`, `disabled`, `aria-label`, `aria-labelledby` |
| `LgSelect<T>` | `lg-select` | `options: LgOption<T>[]`, `[(value)]`, `label` (required), `placeholder`, `disabled`; `open` signal |

`LgOption<T> = { value: T; label: string; disabled?: boolean }`.

CSS classes: `lg-glass` (added by `lgGlass`), `lg-pane` (fake glass; on `a` or
`button` it lifts on hover), `lg-visually-hidden`.

Lower-level helpers from `core` are exported too (`createSpring`,
`attachPress`, `createLens`, `refract`, `paintRim`, and others). Prefer the
directives and components.

## Customising

Change look through CSS variables (`--lg-glass`, `--lg-blur`, `--lg-fill`,
`--lg-on`, `--lg-pane`, `--lg-option-padding`, …); see the README for the full
list. After changing glass variables at runtime, call `refit()`.

## Workspace

- `projects/ng-liquid-glass`: the library. Styles are in
  `src/styles/ng-liquid-glass.css`.
- `projects/demo`: the demo app (`npm start`).
- `npm run build` builds the library into `dist/ng-liquid-glass`.
