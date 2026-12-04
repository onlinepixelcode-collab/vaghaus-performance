# VagHaus Performance — demo site

Pixel Code demo for VagHaus Performance (performance parts for VW, Audi, BMW and Mercedes-Benz, South Africa).

- `src/pages/` — page sources
- `build/build.mjs` — static generator: `node build/build.mjs` writes `site/`
- `site/` — the built site, ready to host as static files

Preview locally:

```bash
python3 -m http.server 5178 --directory site
```

## Live demo

https://onlinepixelcode-collab.github.io/vaghaus-performance/ (GitHub Pages, served from the `gh-pages` branch).

Publish changes after rebuilding:

```bash
node build/build.mjs && git add -A && git commit -m "Update site" && git push && git push -f origin $(git subtree split --prefix site):refs/heads/gh-pages
```
