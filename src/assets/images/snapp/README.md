# Snapp case study assets

All five image slots are resolved centrally in `src/content/snapp-assets.ts`.
No screenshots, comments, or product UI have been fabricated. Three generated
conceptual illustrations temporarily fill the missing story images. They have
localized temporary captions and alt text, never screenshot descriptions.
Any slot with neither a real nor a temporary image renders a minimal placeholder.

The After / author's proposal uses the supplied
`src/assets/images/snapp-redesign.jpeg`, optimized as `proposed-design.webp`
with responsive variants. It takes precedence over the temporary illustration.

The LinkedIn conversation uses `src/assets/images/snapp-testimonial.png`,
optimized as `linkedin-post-comments.webp` with responsive variants.

| Slot | Base asset (WebP; AVIF also supported) |
| --- | --- |
| Cover, home card thumbnail, Open Graph | `cover.webp` |
| Original Snapp modal | `original-modal.webp` |
| LinkedIn post and actual comments | `linkedin-post-comments.webp` |
| Author's proposed design | `proposed-design.webp` |
| Updated Snapp modal | `updated-modal.webp` |

The image supplied in the chat is prepared as `cover.webp` from
`src/assets/images/snapp-thumbnail.jpeg`.
It also fills the original car-cleanliness-modal slot unless a separate
`original-modal.webp` or `.avif` is present. The updated slot is a different
modal, about air conditioning, and currently uses a conceptual illustration.

## Temporary illustrations

Generated with the built-in ImageGen tool. The exact prompts are retained in
`generation-prompts.json`. Delivery assets and their responsive variants are:

- `linkedin-post-comments-temporary.webp` — conversation / sharing an observation
- `proposed-design-temporary.webp` — clarity at a moment of decision
- `updated-modal-temporary.webp` — car, air conditioning and explanation

Real files from the table above always take precedence. For example, adding
`updated-modal.webp` and rebuilding automatically replaces its temporary image
and restores the actual-image caption and alt text. No component edits or
deletion of the temporary files are required.

Use `--temporary` as the final helper argument to prepare a temporary source.
The helper records each asset's actual dimensions in `dimensions.json` to reserve
the correct space during loading. When manually adding an image, update its
dimensions entry or use the helper to do so automatically.

Prepare an actual image with the existing Sharp dependency, from the project root:

```sh
node scripts/prepare-snapp-image.mjs cover /absolute/path/to/the-supplied-image.jpg
node scripts/prepare-snapp-image.mjs original-modal /absolute/path/to/original.png
node scripts/prepare-snapp-image.mjs linkedin-post-comments /absolute/path/to/post.png
node scripts/prepare-snapp-image.mjs proposed-design /absolute/path/to/proposal.png
node scripts/prepare-snapp-image.mjs updated-modal /absolute/path/to/updated.png
```

The helper writes the base WebP (maximum width 1440px) and available 640px,
960px and 1440px variants, without enlarging the source. Files use the names
`cover-640.webp`, `cover-960.webp`, etc. Only actual variants enter `srcSet`.
Optional AVIF variants use the same names and `.avif` extension. Rebuild after
adding/replacing files. Base files are required; variants are optional.

The cover loads eagerly on the case study; the card and story images load
lazily. Story screenshots retain their full aspect ratio. The thumbnail uses
a crop; all captions, placeholders and alternative text live in
`src/content/snapp.ts` alongside the Persian and English story.

The full Persian reference is kept in `src/content/snapp.ts`, together with
its English adaptation. The updated-modal slot is for the air-conditioning
modal, not another version of the car-cleanliness question.
