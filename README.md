# orchestrata-site

The Orchestrata website, served by GitHub Pages. It will live at <https://orchestrata.io> once the domain is pointed here.

Plain HTML and CSS, no build step. Edit the files and push to `main`; Pages redeploys in a minute or two.

| Path | Page |
|---|---|
| `index.html` | One-page site: services, sample agent-team demo, selected work (Advertiz.ai, FlightLine), FAQ, accessibility statement |
| `404.html` | Not-found page |
| `icon.svg` | Browser tab icon |
| `.nojekyll` | Tells Pages to serve the files as they are |

Built to Section 508 / WCAG 2.1 AA: skip link, visible focus, reduced-motion and forced-colors support, light and dark themes.

## Custom domain (not set yet)

To serve the site at orchestrata.io:

1. Add a `CNAME` file containing `orchestrata.io`, or set it under Settings → Pages → Custom domain.
2. In GoDaddy DNS for orchestrata.io, add A records for `@` pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`, and a `CNAME` record for `www` pointing to `jbultena-dev.github.io`.
3. Once the certificate is issued, turn on Enforce HTTPS.
