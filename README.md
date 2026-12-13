# Klaatu website

The official website for Klaatu, runtime assurance for walking robots.

Static site, no build step: `index.html`, `assets/css`, `assets/js`, `assets/video` (demo renders) and `assets/img` (posters, favicon).

Preview locally:

```bash
python3 -m http.server 8000
```

To publish with GitHub Pages: Settings → Pages → Deploy from branch → `main`, folder `/`.

Before going live, set the contact address in `index.html` (search for `TODO`).

Drone and UGV demos: put the videos at `assets/video/drone.mp4` and `assets/video/ugv.mp4`. Until they exist, the "Beyond legs" section shows their title cards; once they do, the page swaps in a player automatically.
