# Love Singh — Cinematic Portfolio

A cinematic, scroll-driven developer portfolio with a canvas glass-shatter hero, 3D project tunnel and an interactive hanging photo.

**🌐 Live:** [lovesingh02k.github.io/Cinematic-Portfolio](https://lovesingh02k.github.io/Cinematic-Portfolio/)

![Portfolio hero](src/assets/projects/portfolio.jpg)

## Highlights

- **Glass-shatter hero.** The portrait cracks and bursts into shards on a hand-written Canvas 2D engine, with dust and an impact flash. Scroll to scrub through it, or click the photo. The name and hero text shatter in sync with the glass.
- **Scroll-scrubbed scenes.** A pinned hero, a 3D "tunnel" reveal for the project grid, an animated experience timeline and section-by-section entrances.
- **Interactive hanging photo.** Grab it to drag, throw, resize or rotate it. Pull too hard and the strings snap, the photo falls, and a new one drops back onto the nail.
- **Particle field.** An ambient canvas particle system that warps with scroll speed.
- **Live projects.** 11 real client and personal sites with screenshots, tags and a detail lightbox.
- **Performance and access.** Lazy-loaded images, `prefers-reduced-motion` support, a responsive mobile layout and touch support.

## Tech stack

| | |
|---|---|
| Build | [Vite](https://vite.dev) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) and hand-written CSS |
| Logic | Vanilla JavaScript (ES modules) |
| Graphics | Canvas 2D, SVG, CSS 3D transforms |
| Hosting | GitHub Pages via GitHub Actions |

No UI framework and no animation library. All effects are custom code.

## Run locally

Requires Node.js 18 or later.

```bash
git clone https://github.com/lovesingh02k/Cinematic-Portfolio.git
cd Cinematic-Portfolio
npm install
npm run dev       # dev server with hot reload
npm run build     # production build to dist/
npm run preview   # serve the production build
```

## Project structure

```
├── index.html              # page markup
├── public/                 # files served as-is (resume PDFs)
├── src/
│   ├── main.js             # entry point: init order + main animation loop
│   ├── assets/             # portrait + project screenshots
│   ├── js/
│   │   ├── config.js       # ALL site content: projects, experience, skills, links
│   │   ├── render.js       # builds sections from config
│   │   ├── shatter.js      # canvas glass-shatter engine
│   │   ├── textShatter.js  # hero text synced to the shatter
│   │   ├── scrollScenes.js # scroll-scrubbed hero + project tunnel
│   │   ├── pendulum.js     # interactive hanging photo physics
│   │   ├── particles.js    # ambient particle field
│   │   └── ...             # loader, lightbox, contact, services, reveal, smooth scroll
│   └── styles/             # one CSS file per section
└── .github/workflows/      # GitHub Pages deploy
```

## Editing content

All text, links, projects, experience and skills live in **[`src/js/config.js`](src/js/config.js)**.

To add a project:
1. Put its screenshot in `src/assets/projects/`.
2. Import the screenshot at the top of `config.js`.
3. Add an entry to `projects`.

The layout updates automatically.

## Deployment

Every push to `main` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). The workflow builds the site and publishes it to GitHub Pages in about a minute.

The build uses relative asset paths (`base: './'` in `vite.config.js`), so `dist/` also works on Vercel, on Netlify or under a custom domain without changes.

## Contact

- **Email:** [lovesingh6475@gmail.com](mailto:lovesingh6475@gmail.com)
- **LinkedIn:** [linkedin.com/in/lovesingh08](https://linkedin.com/in/lovesingh08)
- **GitHub:** [@lovesingh02k](https://github.com/lovesingh02k)

---

© Love Singh. You're welcome to take inspiration from the code. Please don't republish the personal content (photos, resume, project details) as your own.
