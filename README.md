# orchestrata-site

The Orchestrata website, served by GitHub Pages. It lives at <https://orchestrata.io>.

Plain HTML and CSS, no build step. Edit the files and push to `main`; Pages redeploys in a minute or two. When you change `assets/site.css` or `assets/site.js`, bump the `?v=` number where every page links them, so browsers don't keep the old copy for up to 10 minutes.

| Path | Page |
|---|---|
| `index.html` | Home: Orchestrata as the AI consulting firm that builds and supports Advertiz.ai. Hero, four services (setup, support, custom builds, partner enablement), setup steps, support band, `#builds`, `#partners`, organizations band, FAQ, inquiry form, accessibility statement. No product pricing: plans and pricing link to advertiz.ai |
| `support/index.html` | Support for businesses on Advertiz.ai: what we help with, what to include, what happens next, and the support request form |
| `small-business/index.html` | Setup and onboarding: what we set up for each app (`#messages`, `#bookings`, `#reviews`, `#social`, `#store`, `#payments`), sample home screen, onboarding steps, what to have ready, owner FAQ |
| `organizations/index.html` | AI consulting and agent builds, the sample agent-team demo, workflow automation with UserTasks, staff augmentation, selected work (Advertiz.ai, FlightLine), FAQ |
| `assets/site.css` | Styles shared by every page |
| `assets/site.js` | Theme, menu, demo, marquee and form script shared by every page (each part runs only if its section is on the page) |
| `404.html` | Not-found page |
| `icon.svg` | Browser tab icon |
| `.nojekyll` | Tells Pages to serve the files as they are |
| `CNAME` | Custom domain for GitHub Pages |
| `supabase/` | Backend for the inquiry form: one table and one Edge Function (not served as pages) |

## Inquiry form

Two forms post to the same function. The form in the Contact section on the home page takes four kinds of inquiry: **small business** owners (Advertiz.ai apps to set up or a custom build, business name and type), **partners** (payment processors, consultants, IT shops: how they want to work with us, company, type and client count), organizations **hiring** (AI consulting, custom builds, workflow automation, staff augmentation) and people **looking for work** (consultants and candidates). The form on `/support/` is for businesses already on Advertiz.ai (topic, urgency, what's happening); it sends `kind=support` from a hidden field. Links can preselect the path with `/?for=small-business#contact`, `/?for=partner#contact`, `/?for=organization#contact` or `/?for=work#contact`, plus `&type=restaurant` (a business type) and `&want=store` (an app, or `custom`); `/support/?want=bookings` checks a support topic. On the home page, links do the same with `data-for`, `data-type` and `data-want` attributes and `href="#contact"`. It posts to the `orchestrata-inquiry` Edge Function in the **Orchestrata** Supabase project (`gsixwvqjxzequuhzifac`, separate from FlightLine), which checks the answers, rate-limits by salted IP hash, and saves each one to the `orchestrata_inquiries` table. Read them in the Supabase dashboard under Table Editor; the `status` column (`new`, `replied`, `closed`, `spam`) is there to track follow-up.

It works without JavaScript too: the browser posts the form and the function redirects back to `#inquiry-sent` or `#inquiry-failed` (on `/support/` for support requests). Support requests marked "Customers are affected" get "(customers affected)" in the email subject.

To set it up in a Supabase project:

1. Run the files in `supabase/migrations/` in order (the second adds the small business path, the third adds partner and support requests).
2. Deploy `supabase/functions/orchestrata-inquiry` with JWT verification off (it's a public form).
3. Optional: set the secret `INQUIRY_SALT` to a long random string (without it, the project's service role key salts the IP hashes).
4. Optional email for each new inquiry: set `RESEND_API_KEY`, `INQUIRY_NOTIFY_TO` (comma-separated addresses) and `INQUIRY_FROM` (an address on a domain verified in Resend). Replies go straight to the person who wrote in.
5. If the project changes, update the form's `action` in `index.html`.

The function's list of interests per path (in `validate.ts`) must match the checkboxes in `index.html` and `support/index.html` and the check constraint in the migrations; change them together.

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
