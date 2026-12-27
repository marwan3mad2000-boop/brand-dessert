# AGENTS.md

Notes for anyone (human or agent) picking this repo up.

## Run it

```bash
npm install
npm start        # http://localhost:4173  (PORT env overrides)
```

`data/tohfa.db` is created and seeded on first boot. Delete it to reset the menu and the orders.

## Layout

```
server/index.js   Express app: /api/menu, /api/orders (POST + GET by code), static /public
server/db.js      schema + seed (categories, items, orders, order_items)
public/index.html one page, dir="rtl", lang="ar"
public/styles.css all styles, no preprocessor, tokens in :root
public/app.js     hero scroll engine, flavour switch, menu render, cart, checkout
public/assets/    webp cut-outs + local woff2 fonts (fonts.css)
scripts/shots.py  Playwright screenshots at 1440 and 390 (needs the server running)
screenshots/      the output of that script
```

## Conventions

- **Copy is Egyptian colloquial Arabic**, short sentences, no corporate tone, no em dashes. Prices in Western digits with `ج`.
- **No build step, no framework.** If you add a dependency to the front end, you own explaining why.
- **Prices and availability live on the server.** The client never sends a price. Keep it that way: `POST /api/orders` re-reads every item from SQLite and recomputes the total.
- **Hero animation is one rAF pass** driven by a single scroll progress value (`heroFrame` in `app.js`). If you add a moving element, add it to that loop instead of starting a second listener.
- **`prefers-reduced-motion`** is handled in CSS and by forcing the hero to its final frame. Keep it working.
- Mobile is a separate layout, not a scaled desktop. Check 390px before you call anything done.

## Gotchas

- The band marquee is rotated; `overflow-x: clip` on `html`/`body` is what keeps it from creating a horizontal scrollbar. Don't remove it.
- The cart drawer is anchored physically left and slides out with `translateX(-102%)`. In RTL, `inset-inline-start` would anchor it on the right and leave it visible on load.
- Product images are transparent WebP cut from white studio shots. A new asset needs the same treatment (flood-fill the white from the corners, trim, resize) or it will show a white box.
- `GET /api/menu` sends `no-store`; static assets are cached for a week. If you change an image, change its filename.

## What this is not

A fictional brand made as a portfolio piece. No real restaurant, no real phone numbers, no payments, no delivery integration.
