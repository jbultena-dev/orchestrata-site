# orchestrata-site

The Orchestrata website, served by GitHub Pages. It lives at <https://orchestrata.io>.

Plain HTML and CSS, no build step. Colors, type and voice follow the Orchestrata brand and style guide (a Design System artifact in Claude). Edit the files and push to `main`; Pages redeploys in a minute or two. When you change `assets/site.css` or `assets/site.js`, bump the `?v=` number where every page links them, so browsers don't keep the old copy for up to 10 minutes.

| Path | Page |
|---|---|
| `index.html` | Home, built to the Orchestrata brand guide (navy and gold, Fraunces and Inter): hero with a sample first month, the four services (automate critical processes, consolidate monthly spend, get found in AI search, setup, training and support) each with its own section (`#automate`, `#spend`, `#ai-search`, `#support`), how we work, who we work with, partners band, organizations band, FAQ, inquiry form, accessibility statement |
| `partners/index.html` | Partner program: why now (sourced stats), three partner types, how it works, partner FAQ, partner request form (`kind=partner`). `/partners/?ptype=processor#apply` preselects the partner type |
| `small-business/index.html` | Redirects to `/#services` (the old apps page; kept so existing links still work) |
| `organizations/index.html` | AI consulting and agent builds, the sample agent-team demo, workflow automation with UserTasks, staff augmentation, selected work, FAQ |
| `assets/site.css` | Styles shared by every page |
| `assets/site.js` | Theme, menu, demo, marquee and form script shared by every page (each part runs only if its section is on the page) |
| `404.html` | Not-found page |
| `icon.svg` | Browser tab icon |
| `.nojekyll` | Tells Pages to serve the files as they are |
| `CNAME` | Custom domain for GitHub Pages |
| `supabase/` | Backend for the inquiry form: one table and one Edge Function (not served as pages) |

## Inquiry form

The form in the Contact section on the home page takes three kinds of inquiry: **small business** owners (which of the four services they want, business name and type), organizations **hiring** (AI consulting, workflow automation, staff augmentation) and people **looking for work** (consultants and candidates). Links can preselect the path with `/?for=small-business#contact`, `/?for=organization#contact` or `/?for=work#contact`, plus `&type=restaurant` (a business type) and `&want=search` (a service: `automate`, `spend`, `search` or `support`). On the home page, links do the same with `data-for`, `data-type` and `data-want` attributes and `href="#contact"`. It posts to the `orchestrata-inquiry` Edge Function in the **Orchestrata** Supabase project (`gsixwvqjxzequuhzifac`, separate from FlightLine), which checks the answers, rate-limits by salted IP hash, and saves each one to the `orchestrata_inquiries` table. Read them in the Supabase dashboard under Table Editor; the `status` column (`new`, `replied`, `closed`, `spam`) is there to track follow-up.

It works without JavaScript too: the browser posts the form and the function redirects back to `#inquiry-sent` or `#inquiry-failed`.

To set it up in a Supabase project:

1. Run the files in `supabase/migrations/` in order (the second adds the small business path, the third adds partner and support requests, the fourth adds the four small business services; the Partners page uses the partner kind).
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
