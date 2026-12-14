# ng-liquid-glass

Liquid glass components for Angular: frosted, lit and, in Chromium, refracting
surfaces in the style of iOS 26.

> **Personal / experimental.** This is a hobby project, not a supported
> product. APIs may change between versions.

- Angular 22, standalone components, signals, zoneless, SSR-safe.
- Plain CSS and CSS variables; light and dark themes.
- `@angular/cdk` is used only for the select's overlay.

<p align="center">
  <img src="docs/overview-light.png" width="49%" alt="Demo page in the light theme: a glass toolbar, tab bar and search button floating over a daytime mountain lake" />
  <img src="docs/overview-dark.png" width="49%" alt="The same page in the dark theme, over the lake at night" />
</p>

## Demo

The demo is a single page in the manner of Apple's Liquid Glass examples.
Glass controls float over a photo, and you can drag the sun, or the moon at
night, behind them. Lower the sun and the sky turns to sunset; in Chrome and
Edge the glass edges bend its light.

<p align="center">
  <img src="docs/sunset.png" width="49%" alt="The sun setting behind the mountains, under a floating glass tab bar" />
  <img src="docs/moonrise.png" width="49%" alt="The moon rising over the mountains in the dark theme" />
</p>

Glass tiles over hard-edged colour show the refracted edge, frost-only glass
and the press spring:

![Three glass tiles over orange, pink and blue circles: refracted edge, frost only, and press to swell](docs/glass.png)

Every component, in both themes:

<p align="center">
  <img src="docs/components-light.png" width="49%" alt="Buttons, a settings list with a search field, switches and a slider, a segmented control and two selects, in the light theme" />
  <img src="docs/components-dark.png" width="49%" alt="The same components in the dark theme" />
</p>

## Derived from glisse

The glass rendering, press physics and switch are ported from
[glisse](https://github.com/0kzh/glisse) by Kelvin Zhang (MIT). glisse is a
React library; this is an independent Angular port and is not affiliated with
or endorsed by its author. The original copyright notice is kept in
[LICENSE](LICENSE).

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

## Theme

The theme follows `prefers-color-scheme` until you set `data-theme` on
`<html>`:

```ts
document.documentElement.dataset['theme'] = dark ? 'dark' : 'light';
```

The dark theme uses charcoal glass and turns the bright rim off.

## Usage

Every piece is standalone; import what you use.

```ts
import { LgButton, LgGlass, LgPress, LgSearchField, LgSegment, LgSelect, LgSlider, LgSwitch, type LgOption } from 'ng-liquid-glass';

@Component({
  imports: [LgButton, LgGlass, LgPress, LgSearchField, LgSegment, LgSelect, LgSlider, LgSwitch],
  // ...
})
```

### `[lgGlass]`: real glass on any element

```html
<nav lgGlass class="toolbar">…</nav>

<!-- Frost and rim only: no refracted edge. -->
<div lgGlass [lgGlassBend]="false" class="sticky-bar">…</div>
```

`lgGlassBend` can change at any time; the glass refits itself.

### `[lgPress]`: springy press

Swells under the pointer, leans toward a drag and lights up where it's held.

```html
<a lgGlass lgPress href="/inbox">Inbox</a>
```

The springs are soft by default (`SOFT_PRESS`). Pass `GLISSE_PRESS` for
glisse's quicker original, or your own `PressFeels`. It can change at any time:

```html
<button lgGlass lgPress [lgPressFeel]="quick">…</button>
```

### `lg-button`

```html
<lg-button (click)="save()">Save</lg-button>
<lg-button variant="filled">Send</lg-button>
<lg-button destructive>Delete</lg-button>
<lg-button tint="#bf5af2">Tinted</lg-button>
<lg-button icon aria-label="Settings"><svg>…</svg></lg-button>
```

Inputs: `variant` (`'glass' | 'filled'`), `tint`, `icon`, `destructive`,
`disabled`, `type`, `pressed` (sets `aria-pressed`), `aria-label` (required
with `icon`).

### `lg-switch`

```html
<lg-switch [(checked)]="dark" aria-label="Dark mode" />
```

Tap it or drag the thumb. Inputs: `checked` (two-way), `disabled`,
`aria-label` or `aria-labelledby`.

### `lg-slider`

Drag the bead, or use the arrow keys, Home and End. While held, the bead
lifts into a lens over the track. The progress colour is `--lg-slider`
(the text colour by default), so the bead never turns blue.

```html
<lg-slider [(value)]="volume" [min]="0" [max]="100" [step]="1" aria-label="Volume" />
```

Inputs: `value` (two-way), `min`, `max`, `step`, `disabled`, `aria-label` or
`aria-labelledby`, `valueText` (spoken instead of the number).

### `lg-search-field`

```html
<lg-search-field [(value)]="query" placeholder="Search settings" aria-label="Search settings" />
```

Inputs: `value` (two-way), `placeholder`, `disabled`, `name`, `aria-label`,
`clearLabel`. Method: `focus()`.

### `lg-segment`

A segmented control. Click, drag the pill, or use the arrow keys, Home and End.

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

Inputs: `options`, `value` (two-way), `disabled`, `aria-label` or
`aria-labelledby`.

### `lg-select`

A select-only combobox whose menu opens in a CDK overlay. Keyboard: arrows,
Home, End, Enter, Space, Escape, Tab and type-ahead.

```html
<lg-select label="Department" [options]="departments" [(value)]="department" placeholder="Choose" />
```

Inputs: `options`, `value` (two-way), `label` (required; read by screen
readers), `placeholder`, `disabled`. Signal: `open`.

### `.lg-pane`: fake glass for repeated surfaces

Real glass is a backdrop filter, and every one costs a compositing pass. Use it
on a handful of surfaces: a sticky bar, a floating button, a toast, an open
menu. For anything that comes in numbers, such as list rows or cards, use the
`lg-pane` class instead. It looks like glass but has no filter, and its hover
shadow is pre-drawn, so hovering animates only `transform` and `opacity`.

```html
@for (person of people; track person.id) {
  <button type="button" class="lg-pane">{{ person.name }}</button>
}
```

## CSS variables

Set them on `:root`, a `[data-theme]` element or any single component.

| Variable | What it sets |
| --- | --- |
| `--lg-foreground`, `--lg-muted` | Text colours |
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
| `--lg-option-padding` | Segment option padding, default `14px` |
| `--lg-menu-glass` | Select menu glass |
| `--lg-pane`, `--lg-pane-edge`, `--lg-pane-highlight`, `--lg-pane-shadow`, `--lg-pane-lift` | Fake glass |

After changing a glass variable at runtime, call `refit()` on the directive
(`#glass="lgGlass"`).

## Browser support

| Feature | Chrome, Edge | Safari | Firefox |
| --- | --- | --- | --- |
| Frost, rim, press, all components | Yes | Yes | Yes |
| Refracted (bent) edge | Yes | No | No |

The bent edge is an SVG filter used as a `backdrop-filter`, which only Chromium
supports. Other browsers show the same glass without the bend; there is no
fallback.

## Performance

- The bend runs six displacement passes per glass, and its cost grows with the
  glass's area times the square of the device pixel ratio. A full-width sticky
  bar with the bend, over scrolling content on a 2x screen, measured about
  30 FPS. With `[lgGlassBend]="false"` it holds the display's full frame rate.
  Turn the bend off on large glass that sits over moving content; the select
  menu already does.
- Blur is capped at `8px` and `backdrop-filter` is never animated.
- Glass inside glass gets an opaque fill instead of a second backdrop filter.
- Give `will-change: transform` only to a sticky glass bar, not to every glass.
- Under `prefers-reduced-motion`, springs jump and transitions are off.

## Accessibility

Every control is a native `button` or `input` with a role, an accessible name,
keyboard support and a visible focus ring. The default colours meet 4.5:1
contrast in both themes. Icon-only buttons log an error in dev mode if they
have no `aria-label`.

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

## License

[MIT](LICENSE). Copyright (c) 2026 Kelvin Zhang (glisse) and Kerim ARAT.
