# Ahmed Majdy Abu Sabha — Portfolio

Personal site in English (`/`) and Arabic (`/ar`): machine learning research, engineering work, study and community.

```bash
npm install
npm run dev
npm run build
```

Set the public origin in `src/data/site.ts` (`siteUrl`) before deploying. The production build prerenders `dist/index.html` and writes `robots.txt` and `sitemap.xml` from that origin.

## The beach

The hero runs the line fitting from [shoreline-tracker](https://github.com/ahmedmsabha/shoreline-tracker) over a simulated shoreline.

- `blender/build_shore.py` models the beach, bakes its light in Cycles and exports a GLB (about two minutes).
- `src/scene/` holds the water shader, the camera path and the tracker.
- `public/scene/shore.glb` is the export, compressed with gltf-transform (`webp --quality 66`, then `meshopt --level high`).
- `public/scene/shore-small.glb` is the phone version: run `resize --width 1024 --height 2048` on the raw export first, then `webp --quality 70` and `meshopt --level high`. Rebuild both after changing the Blender script.
- With reduced motion or no WebGL, the page shows `public/scene/shore-*.webp` instead.

## The project models

`src/scene/models/` draws one small 3D model per project, plus the module books and the guide steps. They are built from code, so they add no model files to download.

- `stage.ts` holds one WebGL renderer for the whole page. It draws each visible model and copies it to that model's own canvas.
- `kit.ts` has the shared materials, the day and night colours and the basic shapes.
- `builders.ts` maps each name to its model. A project picks one with `model` in `src/data/content.ts`, and describes it in `shows` for screen readers.
- `gaza.ts` is real data from the MedRelay map: OCHA boundaries and 2026 rates for acute watery diarrhoea.
- The Almulhim screens in `public/work/` are the unreleased version with demo data.

## CV

The download buttons serve `public/Ahmed_Abu_Sabha_CV.pdf`. Replace that file to update the CV.

## Deploy

The site is served by GitHub Pages from the [ahmedmsabha.github.io](https://github.com/ahmedmsabha/ahmedmsabha.github.io) repository, which holds only the built files.

```bash
npm run deploy
```

This builds the site and replaces what is in that repository with `dist/`.
