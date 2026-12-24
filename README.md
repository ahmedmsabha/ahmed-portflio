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
- `library.ts` holds the bookcase and the book that opens. `motifs.ts` holds the figure that stands up out of each book.
- `window.ts` holds the window a project opens in. A project shows a screenshot from `public/work/shots/`, or a drawing when there is no screenshot worth showing.

Clicking a book or an object calls `onPick` on `<Model>`, and `src/components/viewer.tsx` opens the window. Everything that opens by clicking a model also has a button in the text, for keyboards and screen readers.

- Courses are in `src/data/courses.ts`, copied from the two transcripts. To add one, add a line with its term, code, mark, field, figure and name.
- What each project's window says is in `src/data/works.ts`.
- Certificates are in `src/data/certificates.ts`. Copy each credential ID from the issuer's page: `proof()` turns it into the link visitors use to check it.
- `src/components/motion.tsx` holds the 2D motion: the dots that draw each section's picture (`src/lib/pictures.ts`), the sea above the contact section, and the numbers that count up.
- Colours live in `src/index.css` for the page and `src/lib/hue.ts` for the 3D scenes. While developing, the buttons at the bottom of the page switch between the palettes in `src/dev/palettes.ts`. They are not in the build.
- `src/lib/motion.ts` is the pause switch in the header. Anything new that moves by itself must stop when `isStill()` is true.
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
