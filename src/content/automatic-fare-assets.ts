import dimensions from "../assets/images/snapp-automatic-fare-adjustment/dimensions.json";

export type AutomaticFareAssetKey = "cover" | "context" | "original" | "proposed";
const files = import.meta.glob<string>(
  "../assets/images/snapp-automatic-fare-adjustment/*.{webp,avif}",
  { eager: true, query: "?url", import: "default" },
);
const basenames: Record<AutomaticFareAssetKey, string> = {
  cover: "cover", context: "rainy-street", original: "original-fare-interface", proposed: "proposed-design",
};

export const automaticFareAssets = Object.fromEntries(Object.entries(basenames).map(([key, basename]) => {
  const file = (suffix: string, format: string) => files[`../assets/images/snapp-automatic-fare-adjustment/${basename}${suffix}.${format}`];
  const srcSet = (format: string) => [640, 960, 1440].flatMap((width) => {
    const src = file(`-${width}`, format);
    return src ? [`${src} ${width}w`] : [];
  }).join(", ") || undefined;
  return [key, {
    src: file("", "webp") ?? file("", "avif"),
    webpSrcSet: srcSet("webp"), avifSrcSet: srcSet("avif"),
    ...(dimensions as Record<string, { width: number; height: number }>)[basename],
  }];
})) as Record<AutomaticFareAssetKey, {
  src?: string; webpSrcSet?: string; avifSrcSet?: string; width?: number; height?: number;
}>;
