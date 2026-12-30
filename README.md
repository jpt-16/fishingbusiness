# ReelDlz

A one-page "coming soon" site: email and phone signup, first-drop hats and clothing sneak peeks. No build step.

Preview locally with `python3 -m http.server` and open http://localhost:8000.

## Signups (Resend)

`api/signup.js` saves each signup to Resend contacts, emails the person a confirmation and notifies the owner. Signups stay closed until these are set:

1. A Resend account, with a domain the business owns verified under Domains. Resend will not send to other people without one.
2. In Vercel, under Settings, Environment Variables: `RESEND_API_KEY`, `RESEND_FROM` (for example `ReelDlz <hello@thedomain.com>`) and `OWNER_EMAIL`. Then redeploy.
3. Optional: in Resend, add a contact property named `phone` so numbers are saved on contacts. They are in the owner notice either way.

The drop announcement is sent as a Broadcast from the Resend dashboard. Resend does not send texts.

The four hats in `index.html` are listed by name until there are photos.

The earlier version with product pages is in the git history.

Legal pages: `privacy.html`, `terms.html`, `accessibility.html`. Update the privacy policy if analytics, texting or selling is added.
