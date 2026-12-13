# Klaatu website

The official website for Klaatu, runtime assurance for walking robots.

Static site, no build step: `index.html`, `assets/css`, `assets/js`, `assets/video` (demo renders) and `assets/img` (posters, favicon).

Preview locally:

```bash
python3 -m http.server 8000
```

To publish with GitHub Pages: Settings → Pages → Deploy from branch → `main`, folder `/`.

Before going live, set the contact address in `index.html` (search for `TODO`).
