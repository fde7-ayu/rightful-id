# Rightful ID skin for the Zitadel Management Console

`rightful-skin.css` is a pure-CSS override layer for the prebuilt Angular console
(`internal/api/ui/console/static/`). No Angular rebuild is required.

## How to inject it

Copy the file next to the console's `index.html` as `assets/brand/rightful-skin.css`
(i.e. `static/assets/brand/rightful-skin.css`), then add this `<link>` **after** the
bundle stylesheet link in `index.html`:

```html
<link rel="stylesheet" href="styles-MU7NQFKN.css">
<link rel="stylesheet" href="./assets/brand/rightful-skin.css">
```

Order matters: the skin must come **after** `styles-*.css` so its equal-specificity
rules win by source order. (Optionally also update `<meta name="theme-color">`
from `#e6768b` to `#13694b`.)

## How the console is themed (what we hook into)

- The app toggles `.light-theme` / `.dark-theme` on the `<cnsl-root>` host element
  (and on the CDK overlay container) at runtime; the bundle ships ~389 component
  custom properties scoped to `.light-theme` and to `html`.
- The bundle **never defines** `--mat-sys-*` tokens — Angular Material components
  reference them only as `var()` fallbacks (e.g.
  `background: var(--mat-slide-toggle-selected-track-color, var(--mat-sys-primary))`).
  Defining the full M3 sys set therefore feeds every component that reads them.
- Fonts: the bundle hard-codes **Lato** in ~105 `font:` shorthand rules plus the
  `body` rule; we restate those selectors with Inter.
- Chrome classes found by grepping the bundle CSS: `.nav` (sticky top bar),
  `.header-wrapper` / `.header-content` / `.org-link` / `.org-switch-button` /
  `.breadcrumb-link` (top app bar), `.sidenav-container`, `.sidenav-settings-list`,
  `.sidenav-sticky-rel`, `.sidenav-setting-group`, `.sidenav-setting-list-element`
  (+ `.active`), `.main-container`, `.app-main-content`, `.app-create-wrapper`,
  `.app-info-wrapper`, `.app-info-row*`, `.app-desc`, `.app-section-title`,
  `.app-formfield`, `.app-input`, `.app-copy-row`, `.app-zitadel-warning`,
  `.cnsl-app-card`, `.cnsl-chip*`, `.cnsl-link`, `.cnsl-error`, `.cnsl-secondary-text`,
  `.cnsl-idp-table-wrapper`, `.cnsl-smtp-table-wrapper`, `.cnsl-state-dot`.

## What the skin overrides

1. **Palette tokens** (`:root`): `--rid-*` — green `#13694b`, purple `#5b4bd6`,
   page `#f6f6f4`, surface `#ffffff`, ink `#161615`, hairline `rgba(22,22,21,0.08)`,
   radii 12/16/20/999px, soft shadows, Inter font stack.
2. **All 80 `--mat-sys-*` tokens** referenced by the bundle (primary/on-primary,
   primary-container, secondary (+purple), tertiary, background, surface +
   surface-container/high/variant, on-surface(-variant), outline(-variant), error,
   inverse-*, state-layer opacities, corner/shape tokens, body/label/title/headline
   typography → Inter, level0–5 elevation shadows).
3. **Console `--theme-*` ramp**: light ramp → Rightful ID neutrals
   (`--theme-light-background-50..900`, `-text`, `-secondary-text`), dark ramp kept
   coherent around `#161615`, plus `--warn` / `--success`.
4. **App tokens**: `--mat-app-background-color`, `--mat-app-text-color`,
   `--mat-app-elevation-shadow-level-0..24` (subtle), and the bundle's accent
   assignments (`--mat-option-selected-state-label-text-color`, checkbox/radio
   selected colors, badge background, stepper selected icon → green).
5. **Typography**: `body` + all 52 Lato `font:` selectors (`.mat-typography`,
   `.mat-h1..h6`, `.mat-body*`, `.mat-caption`, `.mat-mdc-standard-chip`,
   `.mat-mdc-tab-header`, `.mdc-list-group__subheader`, …) → Inter; headings bumped
   to weight 600 with slight negative tracking.
6. **Chrome**: `.nav` and `.header-wrapper` → translucent white with blur and
   hairline bottom border (`!important` to match the bundle's own `!important`);
   org-link / org-switch-button / breadcrumb hovers → soft ink tint; `.slash` → muted.
7. **Sidebar**: `.sidenav-setting-group` → muted uppercase over hairline;
   `.sidenav-setting-list-element` → ink-2 text, rounded hover, active state =
   green text on green tint; removed the dark indented background.
8. **Buttons**: filled/raised/protected → green container + white label; tonal →
   green tint; outlined/text → green; warn → `#b42318`; accent → purple; all button
   shapes → 12px; re-states the bundle's `.mat-primary/.mat-accent/.mat-warn`
   color blocks under both `.light-theme` and `cnsl-root.light-theme`.
9. **Cards**: elevated/outlined/filled → white, 20px radius, hairline border, soft
   shadow (`--rid-shadow-card`).
10. **Tables/lists**: white surface, 16px radius wrapper, hairline border, muted
    header row, ink hover rows, green active-indicator tint.
11. **Form fields**: white filled container, 20% ink outline, green focus outline +
    label + focus overlay, 12px radius, Inter.
12. **Dialogs/menus/sheets/tooltip/snackbar**: white, 16–24px radii, pop shadow.
13. **Chips/badges**: pill radius, green badge background.
14. **Tabs/toolbar/progress/toggles/dividers**: green indicator/label, green
    progress, hairline dividers, white toolbar.
15. **`.app-*` / `.cnsl-*` helpers**: descriptions muted, titles ink, warning amber,
    error red, state dot green, rounded form-field/copy-row wrappers.

## Specificity / safety notes

- Appended after the bundle, equal-specificity `.light-theme` rules win by order.
- The root-element rules are additionally stated as `cnsl-root.light-theme`
  (class+type beats class) so they win even if load order changes.
- `!important` is used only where the bundle itself uses it (`.nav`,
  `.header-wrapper` backgrounds) and on the typography `font-family` restatements
  (the bundle's `font:` shorthand would otherwise re-assert Lato).
- Dark theme is kept coherent (dark neutrals around `#161615`, green primary) but
  the design target is the light theme, which is the console default.