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
