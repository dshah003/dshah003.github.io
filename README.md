# Darshan's personal website

A static portfolio of robotics, electronics, and other workshop projects built with Astro, React, TypeScript, Tailwind CSS, and MDX. The site generates 16 pages across Home, five sections, nine project overviews and a custom 404. Four projects feature on Home. Visitors can wave to DASH, the official workshop mascot, type `dash help` in the homepage terminal, try the two-joint robot arm in the Lab, switch themes, enable blueprint mode, and navigate with the Workshop terminal.

## Branches

Continue work on the full workshop on `develop`. The `main` branch is for production and serves the temporary Coming Soon page. To read the production preview, domain setup, and full-site release instructions locally, run `git show main:README.md`.

## Run locally

Use Node.js 22.23.4 or newer. Run these commands from the repository root.

```sh
npm ci
npm run dev -- --background
```

Open [the local development site](http://localhost:4321/). For a phone preview, open the development machine’s LAN address on port 4321 from the same network. The project enables LAN access in its [Astro configuration](astro.config.mjs).

| Command | Purpose |
| --- | --- |
| `npm run dev -- status` | Check the background server |
| `npm run dev -- logs` | Read the server logs |
| `npm run dev -- stop` | Stop the server |
| `npm run check` | Run Astro and TypeScript diagnostics |
| `npm run build` | Generate the static site in `dist/` |
| `npm run preview` | Preview the generated site locally |

## Edit a project

Edit project names, categories, and homepage selections in [the Workshop catalog](src/data/workshop.ts). Each case study lives in [the MDX project collection](src/content/projects/). Its filename matches the catalog slug, and its frontmatter description supplies both the catalog summary and the page introduction. For example, [the Mark Five AMR entry](src/content/projects/mark-five.mdx) generates `/workshop/mark-five/`.

## Add a page

Use [the Workshop layout](src/layouts/Workshop.astro) for new Workshop pages. For a different page layout, use [the base layout](src/layouts/Base.astro) as its outer shell and pass metadata through the `head` slot. The base layout provides Cloudflare Web Analytics for both.

## Project documentation

- [Roadmap](ROADMAP.md) tracks completed milestones, outstanding checks, and release tasks.
- [Design brief](DESIGN.md) describes the site structure, visual system, and direction for future features. The [original HTML prototype](reference/workshop-preview.html) is the visual reference.
- [Repository instructions](AGENTS.md) cover development, verification, content approval, and publication. Deployment to GitHub Pages requires Darshan’s explicit approval.

## Copyright

© 2026 Darshan Shah. All rights reserved. See [LICENSE](LICENSE) for details; third-party software and assets remain subject to their own licenses.
