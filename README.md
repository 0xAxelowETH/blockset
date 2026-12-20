# Blockset

<img src="assets/crab.gif" width="260" alt="The mascot: a blue square with two white eyes, one huge claw, one small claw and six legs, walking and snapping">

Page templates, loaders and themes for crypto apps on Base. Plain HTML, CSS and JavaScript: no framework, no build, no packages to install.

**[Open the live demo](https://0xaxeloweth.github.io/blockset/)**

[![Blockset gallery: a globe made of blocks beside the headline "Start your Base app from a block."](docs/img/index.png)](https://0xaxeloweth.github.io/blockset/)

## Start

```sh
git clone https://github.com/0xAxelowETH/blockset
cd blockset
npx serve .
```

You can also open `index.html` directly. To use one page, copy its file from `templates/` and keep the `core/` folder beside it at the same relative path.

## Templates

| | |
|---|---|
| ![Product site](docs/img/landing.png)<br>**Product site** `landing.html` | ![Token page](docs/img/token.png)<br>**Token page** `token.html` |
| ![Swap](docs/img/swap.png)<br>**Swap** `swap.html` | ![Portfolio](docs/img/dashboard.png)<br>**Portfolio** `dashboard.html` |
| ![Mint](docs/img/mint.png)<br>**Mint** `mint.html` | ![Personal site](docs/img/builder.png)<br>**Personal site** `builder.html` |
| ![Coming soon](docs/img/soon.png)<br>**Coming soon** `soon.html` | ![Global transfer](docs/img/globe.png)<br>**Global transfer** `globe.html` |
| ![Block explorer](docs/img/explorer.png)<br>**Block explorer** `explorer.html`, live from Base | ![Agent](docs/img/agent.png)<br>**Agent** `agent.html` |
| ![Bridge](docs/img/bridge.png)<br>**Bridge** `bridge.html` | ![Name search](docs/img/name.png)<br>**Name search** `name.html` |
| ![Waiting room](docs/img/wait.png)<br>**Waiting room** `wait.html`, with a game | ![Page not found](docs/img/404.png)<br>**Page not found** `404.html` |

The explorer shows real blocks. Prices, balances, swaps, mints, names and payments in the other templates are samples. Comments in the code mark where your own data goes.

## Vibes

A vibe is one set of CSS variables: colour, type, corners, borders and shadow. Set it on the root element, or add `?vibe=arcade` to any page's URL.

```html
<html data-vibe="midnight">
```

| Vibe | Look |
|---|---|
| `ledger` | White graph paper, black ink, pure blue |
| `midnight` | Near-black with bright blue |
| `blueprint` | Full blue with white lines and tall capitals |
| `receipt` | Thermal paper, typewriter type, dashed rules |
| `arcade` | Yellow, thick outlines, pixel lettering |
| `cloud` | Sky blue, round corners, soft shadows |

To make your own, copy a block at the top of `core/blocks.css`, rename it and change the values.

## Loaders

<img src="assets/builder.gif" width="330" alt="A builder in a blue helmet and blue work clothes sits with one leg folded, hammers a blue block, then wipes the forehead">

### Pixel scenes

<img src="assets/pixel-loaders.gif" width="648" alt="Nine pixel loaders: jump, chomp, snake, rocket, bridge, wallet, gas, sign and faucet">

```html
<script src="core/pixels.js" defer></script>
<canvas data-pixel="jump" role="img" aria-label="Loading" style="width:120px"></canvas>
```

| `data-pixel` | Suits |
|---|---|
| `jump` | Anything; a block knocks a coin loose |
| `chomp` | Working through a queue |
| `snake` | Reading blocks |
| `rocket` | Launching, deploying |
| `bridge` | Moving funds between networks |
| `wallet` | Receiving funds |
| `gas` | Estimating fees |
| `sign` | Waiting for a signature |
| `faucet` | Test funds |

`core/pixels.js` works on its own. Colours follow the vibe. If you add a canvas later, call `Pixels.all()`.

### CSS loaders

`core/loaders.css` works without the rest of the kit. Size a loader with `font-size`.

```html
<span class="ld ld-mine" role="status" aria-label="Loading"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
```

| Class | Number of `<i>` | Suits |
|---|---|---|
| `ld-mine` | 9 | Waiting for a block |
| `ld-orbit` | 1 | General |
| `ld-chain` | 0 | Syncing |
| `ld-stack` | 3 | Building, deploying |
| `ld-confirm` | 6 | Confirmations |
| `ld-mempool` | 3 | Pending transaction |
| `ld-bar` | 0 | Page or file loading |
| `ld-coin` | 1 | Payments |
| `ld-merkle` | 7 | Verifying |
| `ld-scan` | 0 | Reading, checking |
| `ld-skeleton` | 3 | Token list rows |
| `ld-hash` | 0 | Set `data-scramble="your text"`; needs `blocks.js` |

### The builder

The builder is drawn on a canvas by `core/builder.js`, which also works on its own:

```html
<script src="core/builder.js" defer></script>
<canvas data-builder role="img" aria-label="Building" style="width:240px"></canvas>
```

The builder is also a GIF for posts and docs: [transparent](assets/builder.gif) or [on white](assets/builder-white.gif).

## Cast

<img src="assets/cast.gif" width="420" alt="Six pixel characters: a whale blowing a coin, a robot typing, a snail with a block for a shell, an owl with a magnifier, a vault catching coins and an astronaut with a blue flag">

```html
<script src="core/cast.js" defer></script>
<canvas data-cast="whale" role="img" aria-label="A whale" style="width:240px"></canvas>
```

| `data-cast` | Suits |
|---|---|
| `whale` | Large transfers |
| `robot` | Agents and automation |
| `snail` | Slow or queued transactions |
| `owl` | Checks and reviews |
| `vault` | Locks, savings, staking |
| `astronaut` | Launches, missing pages |

With the builder and the crab, that makes eight. Use widths that are multiples of 80px for the sharpest pixels.

## Controls

| Markup | What it is |
|---|---|
| `<button class="btn block">` | A button that presses down like a key |
| `<button class="btn" data-hold="1100"><span>Hold to sign</span></button>` | Hold to confirm, for that many milliseconds. Fires `blocks:held` |
| `<input type="checkbox" class="switch" role="switch">` | A square switch. Give it a label |
| `<div class="cells" role="progressbar" style="--v:60%">` | Progress in cells |

## Mascot

Both characters are pixel art drawn in code, so they stay sharp at any size and move at full frame rate.

```html
<script src="core/crab.js" defer></script>
```

The crab roams the whole window, snaps its claws and runs from the pointer. It needs no other file from the kit, clicks pass through it, and it stands still for people who prefer reduced motion. `Crab.stop()` and `Crab.start()` turn it off and on, so give visitors a button for that.

### Blocks to crush

<img src="assets/crab-crush.gif" width="330" alt="The crab grips a blue block in its big claw and squeezes three times until it bursts into pieces">

```html
<div data-crab-blocks="6"></div>
```

When the row is on screen, the crab walks over and crushes the blocks one by one. A new set drops in after the last one.

GIFs: crab [transparent](assets/crab.gif) or [on white](assets/crab-white.gif), crushing [transparent](assets/crab-crush.gif) or [on white](assets/crab-crush-white.gif).

## Whale

<img src="assets/whale.gif" width="420" alt="Square cells form a whale that swims past and blows a spout of blue blocks">

```html
<script src="core/whale.js" data-every="30" defer></script>
```

Every 30 seconds or so, a whale made of square cells swims past and blows a spout of blocks. It takes turns between three routes: `loop` (a full somersault), `leap` (up, over and down) and `wave`. Its body bends along the route. Clicks pass through it, and it stays away for people who prefer reduced motion. The whale is blue in every vibe; set `--whale` for another colour. `Whale.swim()` calls it at once, for example after a large transfer, and `Whale.swim('loop')` picks the route. GIFs: [transparent](assets/whale.gif) or [on white](assets/whale-white.gif).

## Page intros

```html
<html data-intro="hash" data-intro-text="hello base">
```

Choose `dissolve`, `mine`, `shutter` or `hash`. Load `blocks.js` in `<head>` without `defer` so the intro covers the first paint. You can also run one yourself: `await Blocks.intro('mine', { duration: 900 })`.

## Pixel backgrounds

```html
<div style="height:320px"><canvas data-field="tide" data-cell="12" aria-hidden="true"></canvas></div>
```

Choose `globe`, `tide`, `orb`, `rain` or `life`. `data-cell` is the size of one block in pixels. Colours follow the vibe, and drawing pauses off screen.

`globe` shows the Earth with transfers moving between cities. Add `data-route="-74,41;107,-6"` (longitude, latitude of two places) to turn it to one route; change the attribute and it turns again.

## Wallet and Base

| Markup or call | What it does |
|---|---|
| `<button data-connect>` | Asks the browser wallet for an address, then switches to Base (chain 8453) |
| `blocks:connected` event on `window` | Fires with the address in `event.detail` |
| `<span data-block>` | Shows the latest Base block number; keeps its own text if the request fails |
| `data-copy="text"` | Copies the text on click |
| `Blocks.toast(text, state)` | Shows a message. State is `ok`, `wait` or `bad` |

`data-connect` uses the injected wallet (`window.ethereum`) and never requests a signature or a transaction. For WalletConnect, Coinbase Smart Wallet or contract calls, add [wagmi](https://wagmi.sh) or [viem](https://viem.sh).

Pages contact two outside services: Google Fonts, and `https://mainnet.base.org` for the block number and the explorer. That public endpoint is rate limited, so use your own RPC in production.

## Building with an AI agent

[AGENTS.md](AGENTS.md) tells a coding agent how the kit fits together. [docs/prompts.md](docs/prompts.md) has prompts to start from.

## License

[MIT](LICENSE). Fonts are loaded from Google Fonts under their own licences. Blockset is an independent project and is not affiliated with Base or Coinbase.
