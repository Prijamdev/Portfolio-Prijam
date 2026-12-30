# Portfolio — Prijam

My personal portfolio: a student developer who learns best by building.
It shows my current project, Avela, what I'm learning, and how to reach me.

Live site: https://privalk67.github.io/Portfolio-Prijam/ (update this if the domain changes)

## Tech

- HTML, CSS, and plain JavaScript (no build step)
- GSAP 3 + ScrollTrigger (loaded from jsDelivr) for scroll animation
- Google Fonts: Bricolage Grotesque, Hanken Grotesk, JetBrains Mono, Caveat
- `glass-ambient.js`: a small canvas layer for the glass light and cursor effects

## Files

```
index.html            Page content and meta tags
style.css             All styles (Maker's Margin theme)
script.js             Projects data, scroll animations, cursor effects
glass-ambient.js      Canvas background (light, dust, glints)
favicon.svg           Site icon
avela.png             Avela home page screenshot (project card)
avela-poster.png      Avela poster (project panel and social preview)
.nojekyll             Tells GitHub Pages to serve the files as they are
robots.txt            Allows search engines to crawl the site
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

- Set the real site address in `index.html` if it is not https://privalk67.github.io/Portfolio-Prijam/.
- Check that `avela.png` and `avela-poster.png` are the images you want.

## Connect

- GitHub: https://github.com/Privalk67
- YouTube: https://www.youtube.com/@TownTalesRBLX0
- Instagram: https://www.instagram.com/prijam.dev/

---

Built while learning.
