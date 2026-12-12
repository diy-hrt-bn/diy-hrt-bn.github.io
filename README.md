# DIY হরমোন

Bangla, openly licensed transfeminine HRT information. Static site: Zola (0.22.x - templates use Tera 1, not Tera 2 / Zola 0.23) + Pagefind.

- `make build` - build to `public/` and index search
- `make serve` - local preview
- Deploy: every push to `main` builds and publishes to GitHub Pages (`.github/workflows/pages.yml`).
- Content license: CC BY-SA 4.0 (`LICENSE`); per-page `extra.license` overrides. Code: MIT (`LICENSE-CODE`).
- Every translated page needs front matter: `source_title`, `source_url`, `source_author`, `source_license`, `license`, `changes`.
- Pages must never mix CC BY-SA text into CC BY-NC-SA pages or vice versa.
