# Reel DLZ

A static website with three pages: home, gear and clothing. There is no build step, so it can be hosted as is (Vercel, Netlify, GitHub Pages).

Preview locally with `python3 -m http.server` and open http://localhost:8000.

## Settings

Everything the owner changes is in `js/config.js`:

- `orderEmail`: where orders and gear requests go (through formsubmit.co, which emails a one-time activation link on the first submission)
- `phone`, `instagram`: shown in the footer
- `prices`: shirt and shorts prices
- `sizes`: sizes offered
- `gear`: items in stock, shown at the top of the gear page

The shorts designs and shirt listings are in `js/site.js`.

## Payments

The site takes no payments. Customers send an order list and the owner confirms price and payment.

## Photos

The product images are mockups. Replace them with photos of the real items before selling.
