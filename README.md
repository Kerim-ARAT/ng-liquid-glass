# ng-liquid-glass

Liquid glass components for Angular in the manner of Apple's iOS 26 and later:
frosted, lit and, in Chromium, refracting surfaces, with selections that lift
into a glass bubble as you press and drag them.

> **Personal / experimental.** This is a hobby project, not a supported
> product. APIs may change between versions.

<p align="center">
  <img src="docs/overview-light.png" width="49%" alt="Demo page in the light theme: a glass toolbar, tab bar and search button floating over a daytime mountain lake" />
  <img src="docs/overview-dark.png" width="49%" alt="The same page in the dark theme, over the lake at night" />
</p>

- Ready-made screen parts: a tab bar, toolbar button groups, a theme toggle
  and toasts, as well as buttons, switches, sliders, segments, selects and a
  search field.
- One motion language: a pressed or moving selection swells like a drop of
  water into a half-clear lens, travels, and lands.
- Angular 22, standalone components, signals, zoneless, SSR-safe.
- Plain CSS and CSS variables; light and dark themes.
- `@angular/cdk` is used only for the select's overlay.
- Ships [AGENTS.md](AGENTS.md), a short guide that lets coding assistants
  build screens with it correctly.

## Demo

The demo is one page in the manner of Apple's Liquid Glass examples. Glass
controls float over a photo, and you can drag the sun, or the moon at night,
behind them. Lower the sun and the sky turns to sunset; in Chrome and Edge the
glass edges bend its light.

<p align="center">
  <img src="docs/sunset.png" width="49%" alt="The sun setting behind the mountains, under a floating glass tab bar" />
  <img src="docs/moonrise.png" width="49%" alt="The moon rising over the mountains in the dark theme" />
</p>

Press a tab, or EN and TR at the top, and the selection lifts into a glass
bubble while it travels. Hold it and drag, and it follows your pointer:

<p align="center">
  <img src="docs/bubble-tabs.png" width="49%" alt="A tab bar whose selection has lifted into a clear glass bubble between two tabs while it is dragged" />
  <img src="docs/bubble-segment.png" width="24%" alt="The EN and TR segment with its pill lifted into a glass bubble on its way to TR" />
  <img src="docs/bubble-slider.png" width="24%" alt="A held slider thumb: a clear glass capsule magnifying the track under it" />
</p>

Glass tiles over hard-edged colour show the refracted edge, frost-only glass
and the press spring:

![Three glass tiles over orange, pink and blue circles: refracted edge, frost only, and press to swell](docs/glass.png)

Every component, in both themes:

<p align="center">
  <img src="docs/components-light.png" width="49%" alt="Buttons, a settings list with a search field, switches and a slider, a segmented control and two selects, in the light theme" />
  <img src="docs/components-dark.png" width="49%" alt="The same components in the dark theme" />
</p>

## Install

```sh
npm install ng-liquid-glass @angular/cdk
```

Add the global stylesheet to your app in `angular.json`:

```json
"styles": ["node_modules/ng-liquid-glass/styles/ng-liquid-glass.css", "src/styles.css"]
```

or import it from your own stylesheet:

```css
@import "ng-liquid-glass/styles/ng-liquid-glass.css";
```

## Quick start

A screen with a theme toggle, a toolbar group, a tab bar with search and a
toast. Every piece is standalone; import what you use.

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

    <main>…</main>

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

## Design rules

The components follow these; follow them too when you build around them.
[AGENTS.md](AGENTS.md) has the full list.

- **Two layers.** Content sits at the bottom; glass controls float above it.
  Glass is for controls and navigation, not for content.
- **Glass is rare.** Use real glass on a few surfaces: a tab bar, a toolbar, a
  floating button, a toast. Rows and cards use `lg-pane`, which looks like
  glass without a backdrop filter.
- **Selection is a bubble.** A pressed, dragged or travelling thumb or pill
  swells past its size like a drop of water, turns half clear, then lands.
  It can always be dragged as well as tapped.
- **Group and separate.** Related icon actions share one capsule
  (`lg-button-group`); search gets its own round button at the end of the tab
  bar.
- **Concentric corners.** An inner radius is the outer radius minus the gap.

## Components

### `lg-tab-bar`

A floating tab bar: icons over labels on one glass capsule. Press any tab and
drag; the selection follows your pointer as a glass bubble and lands on the
nearest tab. A projected `lg-button icon` becomes a round accessory as tall as
the bar.

```html
<lg-tab-bar [options]="tabs" [(value)]="tab" aria-label="Sections">
  <lg-button icon aria-label="Search"><svg>…</svg></lg-button>
</lg-tab-bar>
```

Inputs: `options` (each with an `icon`, SVG path data in a 24 by 24 box),
`value` (two-way), `disabled`, `bend`, `aria-label` (required).

### `lg-button-group`

Buttons that share one glass capsule, as iOS groups Undo and Redo, or Share
and Favorite. The buttons inside drop their own glass.

```html
<lg-button-group aria-label="Share and save">
  <lg-button icon aria-label="Share"><svg>…</svg></lg-button>
  <lg-button icon aria-label="Favorite" [pressed]="liked"><svg>…</svg></lg-button>
</lg-button-group>
```

Inputs: `aria-label` (required), `bend`.

### `lg-theme-toggle`

A glass capsule with a sun, a switch and a moon. It sets `data-theme` on
`<html>` for you.

```html
<lg-theme-toggle [(dark)]="dark" />
```

Inputs: `dark` (two-way), `apply` (default `true`; `false` leaves
`data-theme` to you), `aria-label` (default `Dark theme`).

### `lg-toast` and `LgToaster`

Place one `<lg-toast />` in your app and call the service from anywhere. The
toast is glass, sits at the bottom centre and is announced to screen readers.

```ts
inject(LgToaster).show('Changes saved'); // duration defaults to 2800 ms
```

Bind `[message]` instead to drive a toast yourself.

### `lg-button`

```html
<lg-button (click)="save()">Save</lg-button>
<lg-button variant="filled">Send</lg-button>
<lg-button destructive>Delete</lg-button>
<lg-button tint="#8a2be2">Archive</lg-button>
<lg-button icon size="large" aria-label="Settings"><svg>…</svg></lg-button>
```

Inputs: `variant` (`'glass' | 'filled'`), `size` (`'small' | 'regular' |
'large'`: 32, 40 or 48px), `tint`, `icon`, `destructive`, `disabled`, `type`,
`pressed` (sets `aria-pressed`), `bend`, `aria-label` (required with `icon`).

### `lg-switch`

```html
<lg-switch [(checked)]="notifications" aria-label="Notifications" />
```

Tap it or drag the thumb. While held, the thumb swells into a half-clear lens
over the track; dragged, it stops at the track's ends. Inputs: `checked`
(two-way), `disabled`, `aria-label` or `aria-labelledby`.

### `lg-slider`

Drag the thumb, or use the arrow keys, Home and End. The thumb is the same
white capsule as the switch's. While held it swells into a clear glass lens
that magnifies the track under it. The progress colour is `--lg-slider` (the
text colour by default), so the thumb never turns blue.

```html
<lg-slider [(value)]="volume" [min]="0" [max]="100" [step]="1" aria-label="Volume" />
```

Inputs: `value` (two-way), `min`, `max`, `step`, `disabled`, `aria-label` or
`aria-labelledby`, `valueText` (spoken instead of the number).

### `lg-segment`

A segmented control. Tap a choice and the pill hops there as a glass bubble;
press and drag it to scrub; or use the arrow keys, Home and End. Give options
an `icon` to stack icons over labels.

```ts
views: LgOption[] = [
  { value: 'all', label: 'All' },
  { value: 'online', label: 'Online' },
  { value: 'away', label: 'Away', disabled: true },
];
```

```html
<lg-segment [options]="views" [(value)]="view" aria-label="Status" />
```

Inputs: `options`, `value` (two-way), `disabled`, `bend`, `aria-label` or
`aria-labelledby`.

### `lg-select`

A select-only combobox whose menu opens in a CDK overlay. Keyboard: arrows,
Home, End, Enter, Space, Escape, Tab and type-ahead.

```html
<lg-select label="Department" [options]="departments" [(value)]="department" placeholder="Choose" />
```

Inputs: `options`, `value` (two-way), `label` (required; read by screen
readers), `placeholder`, `disabled`. Signal: `open`.

### `lg-search-field`

```html
<lg-search-field [(value)]="query" placeholder="Search settings" aria-label="Search settings" />
```

Inputs: `value` (two-way), `placeholder`, `disabled`, `name`, `aria-label`,
`clearLabel`. Method: `focus()`.

### `[lgGlass]` and `[lgPress]`: your own glass

```html
<nav lgGlass class="toolbar">…</nav>

<!-- Frost and rim only: no refracted edge. -->
<div lgGlass [lgGlassBend]="false" class="sticky-bar">…</div>

<!-- Swells under the pointer and leans toward a drag. -->
<a lgGlass lgPress href="/inbox">Inbox</a>
```

`lgGlassBend` can change at any time; the glass refits itself. Press springs
are soft by default (`SOFT_PRESS`); pass `GLISSE_PRESS` for glisse's quicker
original, or your own `PressFeels`. That can change at any time too:

```html
<button lgGlass lgPress [lgPressFeel]="quick">…</button>
```

### `.lg-pane`: fake glass for repeated surfaces

Real glass is a backdrop filter, and every one costs a compositing pass. For
anything that comes in numbers, such as list rows or cards, use the `lg-pane`
class. It looks like glass but has no filter, and its hover shadow is
pre-drawn, so hovering animates only `transform` and `opacity`.

```html
@for (note of notes; track note.id) {
  <button type="button" class="lg-pane">{{ note.title }}</button>
}
```

## Theme

The theme follows `prefers-color-scheme` until `data-theme` is set on
`<html>`, which `lg-theme-toggle` does for you. To set it yourself:

```ts
document.documentElement.dataset['theme'] = dark ? 'dark' : 'light';
```

The dark theme uses charcoal glass with the bright rim off and a thin top
highlight.

## CSS variables

Set them on `:root`, a `[data-theme]` element or any single component.

| Variable | What it sets |
| --- | --- |
| `--lg-foreground`, `--lg-muted` | Text colours |
| `--lg-accent` | Selected tab label colour |
| `--lg-glass` | Glass fill |
| `--lg-blur` | Glass blur, default `3px`. Keep it at `8px` or less |
| `--lg-rim-shine` | Strength of the lit rim; `0` turns it off |
| `--lg-edge`, `--lg-drop` | Hairline edge and drop shadow |
| `--lg-float` | Soft shadow that lifts glass off the page |
| `--lg-sheen` | Top highlight line on dark glass |
| `--lg-nested` | Fill of glass inside glass |
| `--lg-hover` | Button hover tint |
| `--lg-fill` | Filled button colour |
| `--lg-on` | Switch "on" colour |
| `--lg-slider` | Slider progress. Defaults to the text colour |
| `--lg-destructive` | Destructive button colour |
| `--lg-ring` | Focus ring |
| `--lg-pill`, `--lg-pill-shadow` | Segment pill |
| `--lg-tab-pill` | Tab bar selection |
| `--lg-segment-height`, `--lg-segment-padding` | Segment size, default `40px` and `3px`; corners follow |
| `--lg-segment-selected` | Chosen segment label colour |
| `--lg-option-padding` | Segment option padding, default `14px` |
| `--lg-menu-glass` | Select menu glass |
| `--lg-pane`, `--lg-pane-edge`, `--lg-pane-highlight`, `--lg-pane-shadow`, `--lg-pane-lift` | Fake glass |

After changing a glass variable at runtime, call `refit()` on the directive
(`#glass="lgGlass"`).

## Browser support

| Feature | Chrome, Edge | Safari | Firefox |
| --- | --- | --- | --- |
| Frost, rim, press, bubbles, all components | Yes | Yes | Yes |
| Refracted (bent) edge | Yes | No | No |

The bent edge is an SVG filter used as a `backdrop-filter`, which only Chromium
supports. Other browsers show the same glass without the bend; there is no
fallback.

## Performance

- The bend runs six displacement passes per glass, and its cost grows with the
  glass's area times the square of the device pixel ratio. A full-width sticky
  bar with the bend, over scrolling content on a 2x screen, measured about
  30 FPS. Without it (`[bend]="false"` on components, `[lgGlassBend]="false"`
  on the directive) it holds the display's full frame rate. Turn the bend off
  on large glass that sits over moving content; the select menu already does.
- Blur is capped at `8px` and `backdrop-filter` is never animated.
- Glass inside glass gets an opaque fill instead of a second backdrop filter.
- Bubbles animate only `transform`, `scale` and `opacity`.
- Give `will-change: transform` only to a sticky glass bar, not to every glass.
- Under `prefers-reduced-motion`, springs jump, bubbles don't hop and
  transitions are off.

## Accessibility

Every control is a native `button` or `input` with a role, an accessible name,
keyboard support and a visible focus ring. The default colours meet 4.5:1
contrast in both themes. Tab bars and button groups require an `aria-label`,
and icon-only buttons log an error in dev mode without one.

## Development

```sh
npm install
npm start                        # demo at http://localhost:4200
npm run build                    # library into dist/ng-liquid-glass
```

The demo is in English by default; switch to Turkish with the EN / TR control
or `?lang=tr`. Other address options: `?theme=dark` or `?theme=light`, and
`?sky=rising`, `?sky=overhead` or `?sky=setting` to place the sun or moon. The
share button copies a link with the current language, theme and sky. Two
sliders drive the whole page: opacity sets the glass, menu and pane fill, and
blur sets `--lg-blur` from 0 to 8px.

## Derived from glisse

The glass rendering, press physics and switch are ported from
[glisse](https://github.com/0kzh/glisse) by Kelvin Zhang (MIT). glisse is a
React library; this is an independent Angular port and is not affiliated with
or endorsed by its author. The original copyright notice is kept in
[LICENSE](LICENSE).

## License

[MIT](LICENSE). Copyright (c) 2026 Kelvin Zhang (glisse) and Kerim ARAT.
