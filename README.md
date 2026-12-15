# orchestrata-site

The Orchestrata website, served by GitHub Pages. It lives at <https://orchestrata.io>.

Plain HTML and CSS, no build step. Edit the files and push to `main`; Pages redeploys in a minute or two. When you change `assets/site.css` or `assets/site.js`, bump the `?v=` number where every page links them, so browsers don't keep the old copy for up to 10 minutes.

| Path | Page |
|---|---|
| `index.html` | Home, in the Advertiz.ai design (plum and peach, the florist photo from Delor's preview, hot-linked from advertiz.ai): hero, the connected wheel with today vs. with, six featured apps by the hat the owner wears, sample home screen, all 24 apps with category filters, trust, industries, pricing, setup, partners band, FAQ, organizations band, inquiry form, accessibility statement |
| `partners/index.html` | Partner program: why now (sourced stats), three partner types, how it works, partner FAQ, partner request form (`kind=partner`). `/partners/?ptype=processor#apply` preselects the partner type |
| `small-business/index.html` | Apps page: each Advertiz.ai app in detail (`#messages`, `#bookings`, `#reviews`, `#social`, `#store`, `#payments`), setup steps, owner FAQ |
| `organizations/index.html` | AI consulting and agent builds, the sample agent-team demo, workflow automation with UserTasks, staff augmentation, selected work (Advertiz.ai, FlightLine), FAQ |
| `assets/site.css` | Styles shared by every page |
| `assets/site.js` | Theme, menu, demo, marquee and form script shared by every page (each part runs only if its section is on the page) |
| `404.html` | Not-found page |
| `icon.svg` | Browser tab icon |
| `.nojekyll` | Tells Pages to serve the files as they are |
| `CNAME` | Custom domain for GitHub Pages |
| `supabase/` | Backend for the inquiry form: one table and one Edge Function (not served as pages) |

## Inquiry form

The form in the Contact section on the home page takes three kinds of inquiry: **small business** owners (which Advertiz.ai products they want, business name and type), organizations **hiring** (AI consulting, workflow automation, staff augmentation) and people **looking for work** (consultants and candidates). Links can preselect the path with `/?for=small-business#contact`, `/?for=organization#contact` or `/?for=work#contact`, plus `&type=restaurant` (a business type) and `&want=store` (an app). On the home page, links do the same with `data-for`, `data-type` and `data-want` attributes and `href="#contact"`. It posts to the `orchestrata-inquiry` Edge Function in the **Orchestrata** Supabase project (`gsixwvqjxzequuhzifac`, separate from FlightLine), which checks the answers, rate-limits by salted IP hash, and saves each one to the `orchestrata_inquiries` table. Read them in the Supabase dashboard under Table Editor; the `status` column (`new`, `replied`, `closed`, `spam`) is there to track follow-up.

It works without JavaScript too: the browser posts the form and the function redirects back to `#inquiry-sent` or `#inquiry-failed`.

To set it up in a Supabase project:

1. Run the files in `supabase/migrations/` in order (the second adds the small business path, the third adds partner and support requests; the Partners page uses the partner kind).
2. Deploy `supabase/functions/orchestrata-inquiry` with JWT verification off (it's a public form).
3. Optional: set the secret `INQUIRY_SALT` to a long random string (without it, the project's service role key salts the IP hashes).
4. Optional email for each new inquiry: set `RESEND_API_KEY`, `INQUIRY_NOTIFY_TO` (comma-separated addresses) and `INQUIRY_FROM` (an address on a domain verified in Resend). Replies go straight to the person who wrote in.
5. If the project changes, update the form's `action` in `index.html`.

The function's list of interests per path (in `validate.ts`) must match the checkboxes in `index.html` and the check constraint in the migrations; change all three together.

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
