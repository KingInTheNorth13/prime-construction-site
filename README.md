# Prime Construction website

Static site for **theprimeconstructions.in**. No build step: upload this folder to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages or cPanel hosting).

## What's inside

| Path | What it is |
|---|---|
| `index.html` | The page, SEO meta tags, Open Graph tags and LocalBusiness schema (JSON-LD) |
| `assets/css/style.css` | All styling |
| `assets/js/main.js` | 3D scene (Three.js), scroll animations (GSAP + Lenis), portfolio, estimator, lead form, tracking |
| `assets/js/config.js` | **Business details, ad/analytics IDs, form endpoint and estimator rates. Edit this first.** |
| `data/projects.json` | Portfolio content |
| `assets/img/projects/` | Portfolio images (currently concept renders, to be replaced with real photos) |
| `admin/` | Decap CMS editor for the portfolio at `/admin` (works on Netlify with Identity + Git Gateway) |
| `robots.txt`, `sitemap.xml`, `site.webmanifest` | Search engine and install files |

## Before launch (needs the client)

1. **Contact details** in `assets/js/config.js` and the JSON-LD block in `index.html`: phone, WhatsApp number, email, PIN code, hours, map pin. Then set `showPlaceholderTags: false`.
2. **Real project photos**: export at 1280×800 (cover) and 640×400 (thumb) as WebP, put them in `assets/img/projects/`, update `data/projects.json`, set `"placeholder": false`.
3. **Estimator rates** (₹ per sq.ft) in `config.js` to match Prime's actual price bands.
4. **Reviews**: replace the three placeholder cards in the Reviews section with real Google reviews (with permission), and add the Google "write a review" link as `reviewUrl`.
5. **Services list**: confirm the eight services match what Prime actually offers.

## Leads

Set `forms.endpoint` in `config.js` to any URL that accepts a JSON POST (Google Apps Script web app writing to a Sheet, Formspree, a Make/Zapier webhook, or a CRM). Each lead includes name, phone, project type, location, budget, timeline, message, the page URL, referrer and **ad attribution** (UTM tags, `gclid`, `gbraid`, `wbraid`, `fbclid` captured on landing). With no endpoint set, the form shows a thank-you screen and offers a pre-filled WhatsApp message.

## Ads and analytics

Fill in `tracking` in `config.js`. Nothing third-party loads until an ID is set.

- `gtmId`: recommended, manage all tags in Google Tag Manager.
- `ga4Id`, `googleAdsId` + `googleAdsLeadLabel`, `metaPixelId`: direct setup without GTM.

Events pushed to `dataLayer` (and GA4 / Meta where configured): `generate_lead` (Google Ads conversion + Meta `Lead`), `click_call`, `click_whatsapp` (Meta `Contact`), `click_email`, `click_directions`, `view_project`, `filter_projects`, `estimate_used`, `estimate_sent_to_form`, plus every button with a `data-track` attribute.

## Editing the portfolio

- **Without code:** deploy on Netlify, enable Identity and Git Gateway, invite the editor, then use `theprimeconstructions.in/admin`.
- **By hand:** copy a block in `data/projects.json`, change the text and image paths. `category` must be `residential`, `commercial` or `interiors`. Cards, filters, counts and the project popup update automatically.

## Performance notes

- Three.js, GSAP and Lenis load from public CDNs with pinned versions. The 3D scene pauses when scrolled out of view, caps pixel ratio on phones, and turns off shadows on mobile.
- `prefers-reduced-motion` disables the loader, smooth scrolling and scroll animations.
- If WebGL is unavailable, a still image replaces the 3D scene.

## Regenerating the concept renders

`tools/render.html` builds the six sample scenes procedurally in Three.js; `tools/render.js` renders them with headless Chromium. These are stand-ins only.
