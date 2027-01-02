# Portfolio — Prijam

My personal portfolio: a student developer who learns best by building.
It shows my current project, Avela, what I'm learning, and how to reach me.

Live site: https://prijam.vercel.app/ (update this if the domain changes)

## Tech

- HTML, CSS, and plain JavaScript (no build step)
- GSAP 3 + ScrollTrigger (loaded from jsDelivr) for scroll animation
- Google Fonts: Bricolage Grotesque, Hanken Grotesk, JetBrains Mono, Caveat
- `glass-ambient.js`: a small canvas layer for the glass light and cursor effects

## Files

```
index.html                Home page: content, meta tags, JSON-LD structured data, FAQ
projects/avela/index.html Avela project page (clean URL: /projects/avela/)
404.html                  Not-found page (noindex)
style.css                 All styles (Maker's Margin theme)
script.js                 Projects data, scroll animations, cursor effects
glass-ambient.js          Canvas background (light, dust, glints)
favicon.svg               Site icon (vector)
favicon.ico               Site icon (16, 32 and 48 px) for browsers and search engines
favicon-32x32.png         Site icon (32 px PNG)
favicon-192x192.png       Site icon (192 px PNG, for Android and manifests)
apple-touch-icon.png      Site icon (180 px PNG, for iOS home screen)
avela.png                 Avela home page screenshot (project card)
avela-poster.png          Avela poster (project panel)
portfolio-og.png          Social preview image for the home page (1200×630)
robots.txt                Allows search engines to crawl the site and links the sitemap
sitemap.xml               Lists the indexable pages
llms.txt                  Short, factual overview for AI search tools
.nojekyll                 Tells GitHub Pages to serve the files as they are
```

## Projects

All projects live in one `PROJECTS` array at the top of the projects section in
`script.js`. The first entry is the top card. To add a project, add one object:

```js
{
  id: "my-project",
  name: "My Project",
  word: "myproject",        // wordmark text (used when there are no images)
  mark: "M",                // wordmark letter
  sub: "Subtitle",          // optional small line under the wordmark
  images: ["my-project.png"], // card pictures, first one is the cover
  poster: "my-project-poster.png", // optional panel image
  href: "https://example.com",     // optional; empty string shows "Coming soon"
  page: "/projects/my-project/",   // optional project page; add the page too
  alt: "Descriptive alt text for the project image",
  label: "Visit",
  summary: "One line about the project.",
  story: "A short note on what it is and why you built it.",
  role: "Solo developer",
  status: "In progress",
  tech: ["HTML", "CSS", "JavaScript"]
}
```

With "reduce motion" turned on, the projects show as a simple list instead of
the card deck.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://127.0.0.1:8000
```

## Deploy

The site is static and has no build step. The files in the repo root are the site.

### Netlify

1. Push this repo to GitHub.
2. In Netlify, choose "Add new site" → "Import an existing project" → pick the repo.
3. Leave build command empty and publish directory as `.` (the root).
4. Deploy. Every push to `main` redeploys the site.

Or drag the project folder onto Netlify Drop.

### GitHub Pages

1. Push this repo to GitHub.
2. Open the repo → Settings → Pages.
3. Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
4. Save. The site is published at `https://<username>.github.io/<repo>/`.
5. If you use that address instead of the Netlify one, update the `canonical`,
   `og:url`, `og:image` and `twitter:image` links in `index.html`.

### Vercel

Import the repo, choose "Other" as the framework, leave the build command empty,
and set the output directory to the repo root.

## Before the first deploy

- Set the real site address in `index.html` if it is not https://prijam.vercel.app/.
- Check that `avela.png`, `avela-poster.png` and `portfolio-og.png` are the images you want.

## SEO, AEO and GEO

The site has search and answer-engine metadata built in. Keep these in sync
when the content changes:

- `index.html`: title, meta description, canonical, Open Graph, Twitter card,
  robots meta, and JSON-LD (`Person`, `WebSite`, `ProfilePage`,
  `SoftwareApplication`, `FAQPage`).
- `projects/avela/index.html`: its own title, description, canonical, social
  metadata, and JSON-LD (`SoftwareApplication`, `BreadcrumbList`).
- `sitemap.xml`: add a new `<url>` entry for every new indexable page.
- `llms.txt`: update the page list, project notes and profile links.
- `robots.txt`: allows all crawlers and points to the sitemap.
- The visible FAQ answers must match the `FAQPage` JSON-LD answers.
- `404.html` is `noindex` and is served automatically by Vercel for unknown paths.

### Submit to search engines

1. Google Search Console: add the property `https://prijam.vercel.app/`, verify
   it with the HTML tag or DNS record, then submit
   `https://prijam.vercel.app/sitemap.xml` under Sitemaps.
2. Bing Webmaster Tools: add the site, verify it, then submit the same sitemap.
3. Check the live pages with the Rich Results Test and the URL Inspection tool
   before expecting any indexing or ranking.
4. Analytics is not installed. Add it only if you choose a privacy-friendly tool
   and add a consent notice where the law requires one.

## Connect

- GitHub: https://github.com/Prijamdev
- YouTube: https://www.youtube.com/@TownTalesRBLX0
- Instagram: https://www.instagram.com/prijam.dev/

---

Built while learning.
