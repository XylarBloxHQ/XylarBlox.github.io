# XylarBlox website

The site for [XylarBlox](https://github.com/XylarBloxHQ/XylarBlox), a launcher for Roblox and Roblox Studio on Linux.

```sh
pnpm install --frozen-lockfile
pnpm run dev
pnpm run build
```

`dist/` uses relative paths, so it can be hosted anywhere static, at a domain root or in a subfolder.

| File | What's in it |
| --- | --- |
| `index.html` | Page structure and most of the copy |
| `src/content.js` | Themes, benchmark results, privacy switches, features, questions and install commands |
| `src/main.js` | Scrolling and everything you can click |
| `site.config.js` | The site's address, used for search engines |
| `seo.js` | Search metadata, sitemap, `robots.txt` and `llms.txt`, made at build time |
| `src/stage.js` | The 3D mark and the flight through it (three.js) |
| `src/scenes.js` | The seven theme backgrounds, as shaders |
| `src/logo.js` | The mark as vector paths |
| `src/frames.js` | Frame times from the published benchmark |

When XylarBlox's `docs/performance.md` changes, update `RESULTS` and `FAQ` in `src/content.js`, `src/frames.js` and the note in `index.html`.

The page follows the system's reduced motion setting and shows a flat version without WebGL.

## Publishing

GitHub Pages serves the built files from the `gh-pages` branch at [the project URL](https://xylarbloxhq.github.io/XylarBlox.github.io/). The source is on `main`. After changing the source, run `pnpm run build`, copy the contents of `dist/` to a clean checkout of `gh-pages`, keep `.nojekyll`, then commit and push that branch. GitHub Pages deploys the branch automatically. The site does not use a custom domain.

## Fonts

Archivo and JetBrains Mono come with their own license files in `src/fonts`.
