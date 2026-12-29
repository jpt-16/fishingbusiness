# Reel DLZ

A static website with three pages: home, gear and clothing. There is no build step, so it can be hosted as is (Vercel, Netlify, GitHub Pages).

Preview locally with `python3 -m http.server` and open http://localhost:8000.

## Settings

The site is a pre-launch page: visitors preview the products and leave their email to hear about the drop. Nothing is sold on it.

Everything the owner changes is in `js/config.js`:

- `signupEmail`: each signup is emailed here (through formsubmit.co, which sends a one-time activation link first). Signups stay closed while it is empty.
- `phone`, `instagram`: shown in the footer

The site collects addresses only. The drop announcement is sent from his own email or a mailing tool.

The shorts designs and shirt listings are in `js/site.js`.

## Photos

The product images are mockups. Replace them with photos of the real items before selling.
