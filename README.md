# Tortina — OrderBase storefront

Beyond dessert.

Built on the **OrderBase** storefront template (Basic) with a Tortina brand layer on top.
Plain **HTML + CSS + vanilla JS**: no build step, no framework. Every page is a standalone
`.html` file you can open locally or drop on any static host.

## Quick start

```bash
PORT=8931 node serve.js     # → http://127.0.0.1:8931
```

Start at `index.html`, or open `pages.html` for a map of every page.

## Brand

| Token | Value | Used for |
|---|---|---|
| Logo pink | `#EC0383` | Hero, the pink dot, large type |
| Primary (`--brand`) | `#DB007D` | Buttons, links (logo pink darkened for 4.9:1 contrast with white text) |
| Ink / price / headings | `#111111` | Text, prices, top bar, footer |
| Blush | `#FFE6F2` | Section and card backgrounds |

Fonts: **Montserrat 900 uppercase** headlines, Montserrat body, **Yellowtail** script accents, IBM Plex Sans Arabic.
The logo's pink dot (`assets/dot.svg`) is the recurring shape. Full notes in `docs/BRAND-BRIEF.md`.

## What's on top of the Basic template

| File | What it does |
|---|---|
| `assets/tortina.css` | Brand layer: type, pill buttons, cards, dot shapes, home sections, dark footer |
| `assets/tortina.js` | Campaign hero slider, marquee, Cake on the Go jars that turn as you scroll, branches by region with "open now", per-branch stock on cards / shop / product page |
| `index.html` | Tortina home: hero → marquee → categories → bestsellers → About + jars → Christmas → cakes → 22 branches → Instagram → services |
| `about.html` | Tortina story page |

## Catalogue

119 products in 14 categories live in `assets/store.js`, all with photos.
Each product carries `stock` per branch id and, where it differs, `priceNC` (North Coast price).
Delivery areas and the location picker are built from the 22 real branches (`branches` in `store.js`).

## Before launch — demo data to replace

- Ratings and review counts on products (generated placeholders)
- Demo orders, wallet history, vouchers and loyalty tiers (`assets/app.js` → ORDERS, VOUCHERS, TIERS)
- Delivery fee (50 EGP) and free delivery threshold (1,500 EGP) are assumptions
- Stock is a snapshot from 7 Dec 2026 morning; wire `products[].stock` to the live branch inventory
- FAQs, terms, privacy and returns copy
- Promo codes WELCOME10 / SAVE50 / VIP20 (`assets/app.js` → PROMO_CODES)

## House rules

1. Every colour is a token. Never hard-code a hex below the TOKENS block.
2. The brand colour means action. Success and error colours never re-theme.
3. Unavailable ≠ hidden: sold-out items stay visible, dimmed, with the reason.
4. The promo code is always an open field with an Apply button.
