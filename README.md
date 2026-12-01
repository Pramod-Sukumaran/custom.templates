# Custom Templates

Static website design previews for the custom templates team. Designs are grouped by client, with each variant in its own self-contained folder.

## Barrett & Stokely

| Design | Concept | Live preview |
| --- | --- | --- |
| [design-01](Sites/barrett-stokely/design-01/) | CAIRO apartment living | [View site](https://pramod-sukumaran.github.io/custom.templates/Sites/barrett-stokely/design-01/) |
| [design-02](Sites/barrett-stokely/design-02/) | Blue Nile apartment living | [View site](https://pramod-sukumaran.github.io/custom.templates/Sites/barrett-stokely/design-02/) |

These are design previews. Property details, availability, and contact features shown in a concept may be illustrative or incomplete.

## Repository layout

```text
Sites/
  barrett-stokely/
    design-01/
      index.html
      styles.css, script.js, other CSS
      assets/          Images and videos
    design-02/
      index.html
      styles.css, script.js, other CSS
      assets/          Images and videos
```

Each design is plain HTML, CSS, and JavaScript; no build step is required. Keep asset paths relative to its `index.html` so the design works at its own URL.

## Preview locally

From the repository root, run `python3 -m http.server 8000`, then open `http://localhost:8000/Sites/barrett-stokely/design-01/` or `http://localhost:8000/Sites/barrett-stokely/design-02/`.

GitHub Pages publishes the `main` branch automatically. A design at `Sites/CLIENT/DESIGN/index.html` is available at `https://pramod-sukumaran.github.io/custom.templates/Sites/CLIENT/DESIGN/` after deployment.
