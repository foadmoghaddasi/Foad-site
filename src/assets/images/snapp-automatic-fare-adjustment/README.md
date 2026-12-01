# Automatic fare adjustment case study assets

The supplied `src/assets/images/Rainy Tehran Ride Request.png` is prepared as
`cover.webp`, with 640px, 960px and 1440px responsive WebP variants. It appears
on the home card, at the top of the case study and in Open Graph metadata.
The other story image slots are not currently rendered in the page.

Add real images in this folder, then rebuild:

| Slot | Base filename |
| --- | --- |
| Cover and home card | `cover.webp` |
| Rainy street / context of use | `rainy-street.webp` |
| Actual existing fare interface | `original-fare-interface.webp` |
| Independent proposed design | `proposed-design.webp` |

AVIF base files are also accepted. Optional responsive variants follow the
same basename: `cover-640.webp`, `cover-960.webp`, `cover-1440.webp`, with actual
pixel widths matching their filenames. AVIF variants use the same convention.
Only files that exist are included in srcSet; no missing-image URLs are emitted.

Record the base image's actual width and height in `dimensions.json`, e.g.
`"cover": { "width": 1440, "height": 1080 }`, to reserve its layout space.
Do not enlarge a smaller source to produce variants. Captions and alt text live
in `src/content/automatic-fare.ts`; paths are centralized in
`src/content/automatic-fare-assets.ts`. The cover is eager on the case study;
the card and other images are lazy.

The embedded prototype is the independent design concept. It has no ride or
payment API connection. Its sample prices, limits and simulation speed are
illustrative, not documented Snapp behavior or research results.
