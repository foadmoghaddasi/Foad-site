import dimensions from "../assets/images/snapp/dimensions.json";

export type SnappAssetKey = "cover" | "original" | "linkedin" | "proposed" | "updated";

// Vite discovers only real files: absent assets never create broken requests.
// Add the documented files and rebuild; no page/component edits are needed.
const files = import.meta.glob<string>(
  "../assets/images/snapp/*.{webp,avif}",
  { eager: true, query: "?url", import: "default" },
);

const basenames: Record<SnappAssetKey, string> = {
  cover: "cover",
  original: "original-modal",
  linkedin: "linkedin-post-comments",
  proposed: "proposed-design",
  updated: "updated-modal",
};

export const snappAssets = Object.fromEntries(
  Object.entries(basenames).map(([key, requestedBasename]) => {
    // The supplied cover is the real, original car-cleanliness screenshot.
    // Reuse it until a separate original-modal asset is supplied.
    const hasOriginal = files["../assets/images/snapp/original-modal.webp"]
      || files["../assets/images/snapp/original-modal.avif"];
    const preferredBasename = key === "original" && !hasOriginal ? "cover" : requestedBasename;
    const hasFile = (name: string) => Boolean(
      files[`../assets/images/snapp/${name}.webp`] || files[`../assets/images/snapp/${name}.avif`],
    );
    // Real images always win over generated temporary illustrations.
    const temporary = !hasFile(preferredBasename) && hasFile(`${preferredBasename}-temporary`);
    const basename = temporary ? `${preferredBasename}-temporary` : preferredBasename;
    const file = (suffix: string, format: string) =>
      files[`../assets/images/snapp/${basename}${suffix}.${format}`];
    const src = file("", "webp") ?? file("", "avif");
    const sourceSet = (format: string) => [640, 960, 1440]
      .flatMap((width) => {
        const url = file(`-${width}`, format);
        return url ? [`${url} ${width}w`] : [];
      }).join(", ") || undefined;
    const size = (dimensions as Record<string, { width: number; height: number }>)[basename];
    return [key, { src, temporary, ...size, webpSrcSet: sourceSet("webp"), avifSrcSet: sourceSet("avif") }];
  }),
) as Record<SnappAssetKey, {
  src?: string;
  temporary: boolean;
  width?: number;
  height?: number;
  webpSrcSet?: string;
  avifSrcSet?: string;
}>;
