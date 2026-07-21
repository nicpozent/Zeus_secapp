# Design Tokens — Zeus Security Assessment Platform

Exact values lifted from the prototype. Reproduce as CSS custom properties on the app root
and swap the whole set per theme (a theme provider). Only these variables change between
themes; all component styles reference the variables.

## Fonts
```
Display / headlines : 'Space Grotesk', sans-serif      (weight 700; letter-spacing -0.5px on H1)
Body / UI           : 'IBM Plex Sans', system-ui, sans-serif
Mono / labels / code: 'IBM Plex Mono', monospace       (uppercase labels, letter-spacing .5–1.4px)
```
Google Fonts: Space Grotesk (500,600,700), IBM Plex Sans (400,500,600), IBM Plex Mono (400,500,600).

## Brand & semantic colours (theme-independent)
```
--brandA   #2E93E6   (primary blue)
--brandB   #3358d4   (deep blue)
--grad     linear-gradient(135deg, #3358d4, #2E93E6)     (primary CTAs, active nav)
--grad-hot linear-gradient(135deg, #ff3d6e, #ff7a45)     (destructive: kill-switch, hot badges)
--ok       #37d39b   (success / validated / connected / active)
--warn     #ffb020   (scoping / medium / pending)
--accent   #ff3d6e   (critical / denied / destructive / high)
--viol     #a78bfa   (manifest stage / audit / privesc accents)
High severity extra: #ff7a45
```

## Theme: Command (default — deep navy)
```
--app-bg  linear-gradient(165deg,#0b1330 0%,#0a1024 60%,#080d1e 100%)
--shell   #0c1430      --panel   #111c42     --panel2  #0e1738
--line    rgba(150,175,255,.13)              --text    #eef2ff
--muted   #9fb0d8      --faint   #6c7fb0
--chip    rgba(150,175,255,.10)              --nav-on  rgba(120,160,255,.16)
--shadow  0 24px 60px -26px rgba(0,0,0,.75)
```

## Theme: Daylight (light)
```
--app-bg  linear-gradient(165deg,#eef2fb,#e4ebf7)
--shell   #ffffff      --panel   #ffffff     --panel2  #f4f7fd
--line    rgba(20,40,90,.11)                 --text    #111a3a
--muted   #57678f      (faint lighter accordingly)
```

## Theme: Carbon (near-black)
```
--app-bg  linear-gradient(165deg,#0a0c12,#060709)
--shell   #0b0d14      --panel   #101319     --panel2  #0c0f15
--line    rgba(255,255,255,.09)              --text    #f2f4f8
--muted   #9aa3b4
```

## Layout
```
Sidebar width        252px (sticky, 100vh, --shell bg, 1px right border --line)
Content max-widths   ~1000px (settings) · 1120–1220px (register/analytics/adapters)
Header               sticky, backdrop-blur(12px), bg color-mix(--shell 82%), flex-wrap on narrow
Card radius          14–18px    Chip radius 5–8px or pill(20px)
Card border          1px solid var(--line);  hover → border brand (--brandA)
Card shadow          var(--shadow)
Nav item             padding 9px 12px; radius 9px; active bg var(--grad) or --nav-on
Gaps                 flex/grid + gap (8–16px); never whitespace-spaced siblings
```

## Type scale (px)
```
H1 view title     29 / 700 / -0.5 tracking (Space Grotesk)
Card/section head 15–19 / 600–700
Body              12.5–13.5 / 400–500
Small / meta      10.5–11.5
Mono label        9–11 / 600 / uppercase / tracking .5–1.4
Metric numbers    26 / 700 (Space Grotesk)
```

## Component states
```
.zbtn:hover     filter brightness(1.08)
.zbtn:active    translateY(1px)
.zcard:hover    border-color var(--brandA)
[contentEditable]:hover  inset 0 -1px 0 var(--brandA); cursor text
[contentEditable]:focus  inset 0 -2px 0 var(--brandA); bg color-mix(--brandA 9%)
overlay .zov    animation zfade .16s ease  (fade+slight rise)
status dot      pulsing (zpulse 1.4s infinite)
scrollbar       10px; thumb var(--line) radius 8px
```

## Pipeline stage colours (Console / Analytics)
```
proposed  #2E93E6   policy   #ffb020   approval #ff3d6e
manifest  #a78bfa   running  #37d39b   evidence #2E93E6
```

## Risk / severity mapping
```
low → --brandA   medium → --warn   high → --accent   critical → --grad-hot
Finding sev: Critical #ff3d6e · High #ff7a45 · Medium #ffb020 · Low #2E93E6
```

## Assets
- Brand mark: Zeus trident/lightning glyph (inline SVG in prototype sidebar). Recreate or
  replace with the house brand mark.
- No external image assets required; all iconography is Unicode glyphs / inline SVG in the
  prototype. Replace glyphs with the codebase's icon set in production.
