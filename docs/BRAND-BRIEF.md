# Tortina — brand brief

> Beyond dessert.

Tortina is a Cairo dessert house: celebration cakes, French-style gateaux, bowls to share, ice cream cakes, cookies, chocolate and the Cake on the Go jars. 22 branches in Cairo, Giza and the North Coast, with delivery and pickup from each one. Hotline 15412.

## Colours

| Token | Value | Source / use |
|---|---|---|
| Logo pink | `#EC0383` | The dot in the logo. Backgrounds, the dot, large type |
| Primary (`--brand`) | `#DB007D` | Logo pink darkened for white button text: 4.9:1 on white (logo pink is 4.3:1, below AA for small text) |
| Pink deep | `#B8006A` | Button hover |
| Ink / text / price / heading | `#111111` | Logo wordmark is black on the square logo |
| Blush | `#FFE6F2` | Section backgrounds, card media |
| Paper | `#FFF6FA` | Soft page tint (current site uses a pale pink page too) |

Current ordering site: pink `oklch(0.648 0.263 360)` ≈ `#F0008A` on buttons, page `oklch(0.969 0.020 344)` ≈ `#FBF0F5`.

## Type

- Current site: Georgia (headings) + Montserrat (body).
- Instagram: heavy uppercase grotesk headlines ("BROWNIES CHEESECAKE"), a pink brush script ("Individual", "on the go"), and a didone script for Christmas.
- This store: **Montserrat 900 uppercase** headlines, Montserrat body, **Yellowtail** for the script accents, IBM Plex Sans Arabic for Arabic.

## Shape

The pink dot over the "i" in the logo (a soft squircle, `assets/dot.svg`). Used as: hero photo frame, category thumbnails, full stop after headlines, marquee separators, stock and branch markers, favicon.

## Tone

Playful · indulgent · confident. Short sentences, food first.

## Business facts

| | |
|---|---|
| Type | food (dessert house) |
| Currency | EGP |
| Delivery fee | 50 EGP (assumed, template default); free over 1,500 EGP (assumed) |
| Order modes on current site | Delivery, pickup, schedule for later, send as a gift |
| Hotline | 15412 |
| Instagram | https://www.instagram.com/tortinashop/ (2,439 posts, 107K followers) |
| Website | https://tortina.shop · ordering: https://order.tortina.shop/en |
| Reviews on current site | Product 4.45 / 5 (29), delivery 4.53 / 5 (15), hidden from the storefront |

## Branches (22)

- **Cairo (8):** Heliopolis, Zamalek, Katameya Heights, Maadi, Nasr City, O1 Mall, Mivida, El Shorouk
- **Giza (4):** Mohandessin, Arkan Plaza, Westown (Sodic), Izar Plaza
- **North Coast (10):** Marina 5, Diplo, Marassi, Caesar Bay, Fouka Bay, Sidi Heneish, La Vista Ras El Hekma, La Vista Bay, El Alamein, Telal

Addresses, hours and pins are in `assets/store.js → branches`.

## Catalogue and stock

- 119 products in 14 categories, every product with its own photo.
- The current site keeps **two copies of the menu**: Cairo/Giza categories and "BID-NC" copies for the North Coast with ~10% higher prices (32 categories in total). Here it is one catalogue: `price` (Cairo & Giza) and `priceNC` (North Coast) on the same product.
- Stock per branch is in `products[].stock` (`{branchId: count}`; `0` sold out today, `-1` made to order, missing = not on that branch's menu). Snapshot taken **7 Dec 2026, ~09:30 Cairo time**, before most branches restock, so many items show "sold out today".
- Cakes (3–4 / 6–8 / 8–10 persons, signature) are one category with sub-categories instead of four separate categories.

## Visuals

Instagram posts supplied by Mitch (`images/brand/ig-*`), the three Cake on the Go jar cut-outs (`images/brand/jar-*.png`), product and category photos from the brand's ordering site.
