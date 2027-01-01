# TDM website

Official product website for **TDM (Turbo Download Manager)** — a free, open-source, multi-connection download manager for Windows 10/11, licensed under the MIT License.

**Live site:** https://abir86843.github.io/tdm-website/

## What is on the site

- **Home** (`/`) — product overview, features, how multi-connection downloads work, real app screenshots, Setup and Portable downloads, the Chrome/Edge extension guide, and an FAQ.
- **Compare hub** (`/compare/`) — index of the comparison and alternative guides, reviewed against vendor pages on January 1, 2027.
- **TDM vs IDM** (`/idm-alternative/`) — free, open-source IDM alternative for Windows: feature table, pricing, where IDM still does more, and migration notes.
- **IDM alternatives** (`/idm-alternatives/`) — 5 real options compared: TDM, Free Download Manager, XDM, Motrix, and JDownloader.
- **Free download manager for Windows** (`/free-download-manager/`) — TDM 1.0.0 feature sheet, limitations, and how it differs from the product named Free Download Manager.
- **TDM vs Free Download Manager** (`/tdm-vs-free-download-manager/`) — sourced comparison of license, platforms, BitTorrent, media tools, browser integration, and privacy.

TDM is our own product. The comparison pages disclose that, cite their sources with a review date, and state TDM's limitations (no DRM, HLS/DASH, or BitTorrent support; Windows only; unsigned build; extension not on a web store). Third-party facts were checked against vendor pages on January 1, 2027 and can change.

## Download TDM 1.0.0

Installers are attached to the [v1.0.0 release](https://github.com/Abir86843/tdm-website/releases/tag/v1.0.0):

| File | Size |
| --- | --- |
| `TDM-Setup-1.0.0.exe` | 122.3 MB |
| `TDM-Portable-1.0.0.exe` | 111.3 MB |

TDM is free under the MIT License: no paid tiers, ads, accounts, trials, or telemetry.

## How the site is built

- Plain static HTML, CSS, and JavaScript. No build step, no framework, and no runtime dependencies.
- Every page works with JavaScript disabled; `main.js` only adds progressive enhancements (mobile navigation, FAQ/details, reveal animations, screenshot lightbox, footer year).
- Fonts are self-hosted in `assets/fonts/`; the site sets no cookies and loads no third-party scripts or trackers.
- The homepage and comparison pages include JSON-LD (`Organization`, `WebSite`, `WebPage`/`CollectionPage`, `Article`, `BreadcrumbList`, `ItemList`) and Open Graph / Twitter card metadata.
- `sitemap.xml`, `robots.txt`, and `llms.txt` list every page. `404.html`, `.nojekyll`, and the IndexNow key file live at the repository root.

## Preview locally

Serve this folder with any static file server, for example:

```bash
npx serve .
```

or, from the app repository:

```bash
npm run serve:website
```

## Verification

From the app repository, `npm run test:website` checks the homepage and `npm run test:website:pages` checks the comparison pages (Playwright Chromium across desktop and mobile viewports, plus no-JS checks).

## License

MIT — see [LICENSE](LICENSE). The website is published by TDM Contributors.
