# Working with Blockset

Static HTML, CSS and JavaScript. There is no build step and there are no dependencies. Keep it that way.

## Layout

- `core/blocks.css`: vibe tokens, then shared components (`.btn`, `.panel`, `.tag`, `.addr`, `.input`, `.nav`, `.list`, `.foot`).
- `core/loaders.css`: loaders. Must keep working without `blocks.css`, so every variable has a fallback.
- `core/blocks.js`: intros, canvas fields, toasts, copy, wallet connect, block number. Exposes `window.Blocks`.
- `templates/*.html`: one file per page, with page-specific CSS and JS inline.
- `core/builder.js`: the builder loader. Standalone, drawn on canvas, loops every `Builder.LOOP` seconds.
- `core/pixels.js`: pixel loaders on a 60 by 40 grid, one function per scene. Run `python docs/pixels-gif.py` after a change.
- `core/cast.js`: six characters, one function each. `s(n)` is a sine that repeats n times per loop, so every motion loops cleanly.
- `core/whale.js`: the passing whale. `shape()` is the body at rest, `ROUTES` are headings by distance, and the body bends along the route. Cells stay on a fixed grid and grow with coverage.
- `core/crab.js`: the mascot. Standalone, drawn on canvas, with feet that stay planted between steps.
- Both characters are pixel art: draw through `art.part()`, keep positions on the grid, and use flat colours.
- `docs/frames.html` and `docs/gif.py` make the GIFs in `assets/` from the character scripts above. `docs/landmask.py` makes the globe's land mask.
- `index.html`: the gallery. Add new templates and loaders to its arrays.

## Rules

- Colours, fonts, corners and borders come from tokens. Do not hard-code them in a template unless the colour belongs to a thing, such as a token's logo.
- Check a change in all six vibes: `?vibe=ledger`, `midnight`, `blueprint`, `receipt`, `arcade`, `cloud`. Add `still` to the query to stop motion.
- No sideways scrolling at 375px wide.
- Motion moves in steps, not smooth curves, and respects `prefers-reduced-motion`.
- Text from a chain, an API or a user is untrusted. Use `textContent`, or escape it before `innerHTML`.
- Never put a private key or a paid RPC key in these files. Everything here is public to visitors.
- Label sample numbers as samples. Do not invent audits, partners, users or returns.

Every page has `og:` tags that point at this repo's demo site. When you copy a page into another project, change `og:url` and `og:image` to that project's own address.
