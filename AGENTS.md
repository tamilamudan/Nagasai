# Animation & Timing Rules (Nagasai Resources Web)

Baseline commit for animation speeds: `18f16b10` (branch `feat/upadated`).
Treat these values as fixed in every future change.

## Scroll Reveals
- `Reveal`: `580ms`, delay `40ms`, ease `[0.16, 1, 0.3, 1]`
- `PerspectiveReveal3D` (desktop): `620ms`, delay `40ms` + its `delay` prop
- `StaggerGroup`: stagger `70ms`, child delay `50ms`
- `StaggerItem`: `1000ms`
- Footer stagger: `110ms`
- `AnimatedCounter`: `1800ms`

## Page & Navigation
- Page enter (`animate-page-enter`): `240ms`
- Navbar: `450ms`; active link `400ms`; mobile menu `280ms`
- Back-to-top button: `220ms`

## Home & Effects
- Hero slides: change every `2500ms`, `700ms` transition
- Commodity Index: `350–550ms`, stagger `100ms`
- Ticker: `28s` loop
- Banner Ken Burns: `24s`
- `AnimeEffects.jsx` and `mobile.css`: keep every current duration, delay, and easing

## Rules
- Do not change any duration, delay, stagger, easing, interval, or scroll trigger margin unless explicitly asked for that exact change.
- Do not turn an animation on or off on either mobile or desktop.
- New components must reuse `Reveal` or `StaggerGroup`.
- If a task would affect timing, stop and ask the user first.

## Verification
- After any change, run `git diff` against `18f16b10` and confirm no timing value changed.
- Ensure `npm run build` passes.
