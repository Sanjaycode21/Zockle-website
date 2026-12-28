# Zockle

A single-page agency portfolio built with React, TypeScript and Vite.

Source repository: [Sanjaycode21/Zockle-website](https://github.com/Sanjaycode21/Zockle-website).

Run `npm ci` and `npm run dev` for development. Run `npm run build` to type-check and build the static site in `dist/`, then `npm run preview` to serve that build.

The original glass logo lives in `public/zockle.png`. The hero uses it as the front texture of a single mesh in `src/glass.ts`. It shows a still version when reduced motion is enabled or WebGL 2 is unavailable. The one-color trace in `public/z.svg` serves as the small navigation mark and favicon. Both fonts are served locally. Their licenses are in `public/`.

## Before launch

- Replace the sample projects in `src/content.ts` and their artwork in `src/Artwork.tsx` and `src/Preview.tsx` with approved work. The three short music clips and illustrated terrain in `public/` were created for these concepts. Update the concept labels in `src/main.tsx` when those projects change.
- To enable delivery, set `VITE_CONTACT_ENDPOINT` in the build environment and rebuild. Use a public URL that accepts multipart POST fields `name`, `email` and `brief`, with a 2xx response for accepted submissions. The endpoint handles validation, spam protection and delivery. Without this setting, the preview downloads a text file locally.
