# Prompts

Open the repository in your coding agent, then start from one of these. Replace the parts in capitals.

**Make a page yours**

> Read AGENTS.md. Copy templates/landing.html to templates/NAME.html and rewrite it for PRODUCT, which lets WHO do WHAT on Base. Keep the structure, use the VIBE vibe, and do not invent numbers or partners.

**Make a new vibe**

> Add a vibe called NAME to core/blocks.css. It should feel like REFERENCE, such as a train ticket or a 90s weather channel. Change type, corners and borders as well as colour. Keep body text at 4.5:1 contrast or better. Add it to VIBES in core/blocks.js and to the README table.

**Make a new loader**

> Add a CSS-only loader called ld-NAME to core/loaders.css that shows WHAT IS HAPPENING. Use steps() timing and the existing variables with fallbacks. Add it to the loads array in index.html and to the README table.

**Connect the swap page to real quotes**

> Replace PRICE in templates/swap.html with quotes from PROVIDER. Show a loading state while a quote is fetched, refresh it every 15 seconds, and handle errors, an expired quote and a declined wallet request. Do not send a transaction until I have reviewed the code.

**Move a page to React**

> Convert templates/dashboard.html into React components. Keep core/blocks.css as it is, import it once, and start Blocks canvases in an effect by calling Blocks.field(canvas).
