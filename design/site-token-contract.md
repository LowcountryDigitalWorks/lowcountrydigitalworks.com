# Site token contract (Coastal / R5 source parity)

Authority: [issue #160](https://github.com/LowcountryDigitalWorks/lowcountrydigitalworks.com/issues/160).

This contract documents how **four source layers** relate for the public marketing site and adds fail-closed machine validation without changing built CSS output.

| Layer | File | Role |
|-------|------|------|
| Brand primitives | `brand/css/brand-tokens.css` | Canonical LDW color + font primitives (`--ldw-*`), synced from `brand/colors.json` |
| Application / design system | `design/tokens.css` | Cross-product semantic tokens (`--color-*`, spacing, radii) for apps + shared tooling |
| Base site runtime aliases | `src/styles/global.css` | Base short aliases (`--bg`, `--text`, …) loaded beneath R5 |
| Live R5 Coastal theme & fallbacks | `src/styles/r5/theme.css`, `src/styles/r5/base.css` | Active production R5 theme (`html[data-dir="l"][data-theme="d2"]`, Pluff & Spartina, shipped via PR #162) plus reduced-motion, reduced-transparency, and `@supports not` solid fallbacks |

## Parity rules (schema v1.1)

1. Brand literals in `site-token-contract.json` must match both `brand/colors.json` and `brand/css/brand-tokens.css`.
2. `design/tokens.css` must continue importing brand tokens and keep documented semantic literals/aliases.
3. `src/styles/global.css` must keep documented aliases to brand primitives and documented literal duplicates (`--muted`, `--border`, radii, layout widths).
4. **Intentional drift (documented):** marketing `--focus` / `--color-focus` is `#235D8C` in `global.css` and `src/styles/r5/theme.css` while `design/tokens.css` uses `--color-focus: #2F766F`.
5. **Live R5 Coastal theme (`src/styles/r5/theme.css`):** top-level `html[data-dir="l"]` layout/tap/motion tokens (`--tap: 44px`, `--header-height: 68px`, `--mobile-bar-min-height: 48px`, `--motion-duration: 180ms`) and active `html[data-dir="l"][data-theme="d2"]` palette/surface/focus/radius tokens must match the contract without conflicting duplicate declarations.
6. **Selective-frost & motion fallbacks (`src/styles/r5/base.css`):** active (uncommented) `@media (prefers-reduced-motion: reduce)`, `@media (prefers-reduced-transparency: reduce)`, and `@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))` rules must remain present so selective-frost surfaces degrade cleanly to solid backgrounds.

## Validation

```bash
node scripts/validate_design_token_contract.mjs
node --test tests/design-token-contract.unit.mjs
```

Parsing uses bounded helpers in `scripts/design_token_contract_lib.mjs` (no new npm dependencies): only block comments `/* … */` are stripped outside quoted strings (CSS has no `//` comments); `:root` and exact top-level selector bodies respect strings, URLs, and brace balance (ignoring nested `@media`/`@supports` blocks when validating top-level selector defaults); active `@import` paths resolve to an exact canonical repo-relative file (no substring matching; remote/absolute/traversal rejected); active fallback at-rules are checked after comment stripping; duplicate custom properties with **different** values fail closed within a block and across blocks for contracted tokens.

`scripts/validate_repository.py` invokes the contract validator and unit tests during hosted `validate` CI.
