# Darshan's Lab

Darshan's Lab is a static Astro site for robotics, engineering, creative projects, and adventures beyond the workbench.

## Branches

| Branch | Purpose |
| --- | --- |
| `main` | Production. Currently builds the single Coming Soon page for `https://darshans-lab.com/`. |
| `develop` | Full workshop site and ongoing development. It contains the original routes, projects, demos, and reference preview. |

To work on the full site, run `git switch develop`, then follow that branch's README. Keep development commits on `develop` until a release is approved. The landing page's copy and approved social profiles are in [`src/data/landing.ts`](src/data/landing.ts).

The repository history includes the full workshop. GitHub Pages publishes the generated production artifact. Confirm repository visibility and Pages eligibility before the first release and obtain Darshan's explicit approval for any visibility change.

## Preview the Coming Soon page

Use Node.js 22.23.4 or newer. The GitHub workflow uses Node.js 24.

```sh
git switch main
npm ci
npm run dev -- --background
```

Open [localhost:4321](http://localhost:4321/). For a phone on the same network, use the development machine's LAN address and port 4321. If port 4321 is in use, start the server with `npm run dev -- --background --port 4390` and use that port. Use `npm run dev -- status`, `npm run dev -- logs`, and `npm run dev -- stop` to manage the background server.

```sh
npm run check
npm run build
npm run preview
```

The preview command serves the production build. The deployable files are in `dist/`. While the landing page is live, `index.html` should be the only generated HTML page. `dist/` also contains the bundled CSS, schematic, sharing image, favicon, and local fonts with their licenses.

## First GitHub Pages setup

After Darshan approves publication, configure GitHub before pointing the domain at Pages.

1. Verify `darshans-lab.com` in the owning GitHub account's **Settings → Pages**. Add the TXT record GitHub provides in the domain's authoritative DNS and keep it in place after verification. [GitHub domain verification](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
2. In the repository's **Settings → Pages**, select **GitHub Actions** as the source and save `darshans-lab.com` as the custom domain. GitHub stores the custom domain in Pages settings across workflow deploys. [GitHub custom domain setup](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
3. At Spaceship, if it still hosts the domain's DNS, set apex `A` records at `@` to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`. Replace conflicting apex web records. For a `www` redirect to the apex, add `CNAME` for `www` pointing to `dshah003.github.io`. [GitHub Pages DNS records](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site#dns-records-for-your-custom-domain)
4. Once the DNS check and certificate are ready, enable **Enforce HTTPS** in **Settings → Pages**. Open [the production site](https://darshans-lab.com/) and check its assets and social links. [GitHub Pages HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)

## Deploy updates

Run `npm run check` and `npm run build`. Review `dist/` for unapproved pages, assets, documents, and credentials. Commit the approved production changes to `main`. After Darshan authorizes publication, push with `git push origin main`. The [Pages workflow](.github/workflows/deploy.yml) builds, uploads, and deploys the Astro output on pushes to `main`. For a manual run, use **Actions → Deploy to GitHub Pages → Run workflow** and select `main`. Both jobs require `main`, including on manual runs. Check the deployment result in **Actions**.

## Replace the landing page with the full site

Once the full workshop is approved for release, start with a clean working tree and up-to-date local branches. Create a release branch from `develop` so the candidate starts with the complete workshop tree. Join the two branch histories while keeping that tree and restore the production workflow from `main`.

```sh
git switch -c release/full-site develop
git merge --no-ff --no-commit -s ours main
git restore --source=main --staged --worktree -- .github/workflows/deploy.yml
```

Carry over any other approved production-only changes. In `astro.config.mjs`, use `site: 'https://darshans-lab.com'` and the root base (`/`, Astro's default). Update the release README and check the production workflow, the staged changes, and the built pages and assets. Then commit the merge. After Darshan approves the release, fast-forward `main` to the reviewed release branch and deploy as above.

```sh
git switch main
git merge --ff-only release/full-site
```

If `main` moves during release review, include its new commits and revalidate the release candidate before deploying.
