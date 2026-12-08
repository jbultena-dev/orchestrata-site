# orchestrata-site

The Orchestrata website, served by GitHub Pages. It lives at <https://orchestrata.io>.

Plain HTML and CSS, no build step. Edit the files and push to `main`; Pages redeploys in a minute or two.

| Path | Page |
|---|---|
| `index.html` | One-page site: services, sample agent-team demo, selected work (Advertiz.ai, FlightLine), FAQ, accessibility statement |
| `404.html` | Not-found page |
| `icon.svg` | Browser tab icon |
| `.nojekyll` | Tells Pages to serve the files as they are |
| `CNAME` | Custom domain for GitHub Pages |
| `supabase/` | Backend for the inquiry form: one table and one Edge Function (not served as pages) |

## Inquiry form

The form in the Contact section takes two kinds of inquiry: people **hiring** (AI consulting, staff augmentation or both) and people **looking for work** (consultants and candidates). It posts to the `orchestrata-inquiry` Edge Function in the **Orchestrata** Supabase project (`gsixwvqjxzequuhzifac`, separate from FlightLine), which checks the answers, rate-limits by salted IP hash, and saves each one to the `orchestrata_inquiries` table. Read them in the Supabase dashboard under Table Editor; the `status` column (`new`, `replied`, `closed`, `spam`) is there to track follow-up.

It works without JavaScript too: the browser posts the form and the function redirects back to `#inquiry-sent` or `#inquiry-failed`.

To set it up in a Supabase project:

1. Run `supabase/migrations/20261206000000_orchestrata_inquiries.sql`.
2. Deploy `supabase/functions/orchestrata-inquiry` with JWT verification off (it's a public form).
3. Optional: set the secret `INQUIRY_SALT` to a long random string (without it, the project's service role key salts the IP hashes).
4. Optional email for each new inquiry: set `RESEND_API_KEY`, `INQUIRY_NOTIFY_TO` (comma-separated addresses) and `INQUIRY_FROM` (an address on a domain verified in Resend). Replies go straight to the person who wrote in.
5. If the project changes, update the form's `action` in `index.html`.

Built to Section 508 / WCAG 2.2 AA: skip link, visible focus that the sticky header never hides, 24px minimum targets, a keyboard-friendly small-screen menu, reduced-motion and forced-colors support, light and dark themes. Last reviewed December 2026.

## Custom domain

`CNAME` points the site at orchestrata.io. DNS lives at GoDaddy:

| Type | Name | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | jbultena-dev.github.io |

Once GitHub issues the certificate, turn on Enforce HTTPS under Settings → Pages.
