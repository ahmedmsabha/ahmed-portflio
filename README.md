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
