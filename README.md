# VagHaus Performance — demo site

Pixel Code demo for VagHaus Performance (performance parts for VW, Audi, BMW and Mercedes-Benz, South Africa).

- `src/pages/` — page sources
- `build/build.mjs` — static generator: `node build/build.mjs` writes `site/`
- `site/` — the built site, ready to host as static files

Preview locally:

```bash
python3 -m http.server 5178 --directory site
```
