import { useState } from "react";
import { Gallery } from "iconsax-react";
import { useLanguage } from "../context/LanguageContext";
import { automaticFareContent } from "../content/automatic-fare";
import { automaticFareAssets, type AutomaticFareAssetKey } from "../content/automatic-fare-assets";
import "./SnappImage.css";

export default function AutomaticFareImage({ asset, thumbnail = false, priority = false }: {
  asset: AutomaticFareAssetKey; thumbnail?: boolean; priority?: boolean;
}) {
  const { language } = useLanguage();
  const content = automaticFareContent[language];
  const text = content.images[asset];
  const image = automaticFareAssets[asset];
  const [failedSource, setFailedSource] = useState<string>();
  const sizes = thumbnail ? "(min-width: 768px) 360px, calc(100vw - 32px)"
    : asset === "cover" ? "(min-width: 900px) 480px, calc(100vw - 40px)"
      : "(min-width: 900px) 740px, calc(100vw - 40px)";
  return (
    <figure className={`snapp-image fare-image${thumbnail ? " snapp-image-thumbnail" : ""}`}>
      <div className="snapp-image-frame">
        {image.src && image.src !== failedSource ? (
          <picture>
            {image.avifSrcSet && <source type="image/avif" srcSet={image.avifSrcSet} sizes={sizes} />}
            <img src={image.src} srcSet={image.webpSrcSet} sizes={sizes} width={image.width} height={image.height}
              alt={text.alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"}
              decoding="async" onError={() => setFailedSource(image.src)} />
          </picture>
        ) : (
          <div className={`snapp-image-placeholder${asset === "cover" || asset === "context" ? " fare-rain-placeholder" : ""}`}>
            {!thumbnail && <>
              <Gallery size="32" color="currentColor" variant="Broken" aria-hidden="true" />
              <span>{text.label}</span><small>{content.placeholder}</small>
            </>}
          </div>
        )}
      </div>
      {!thumbnail && <figcaption>{text.caption}</figcaption>}
    </figure>
  );
}
