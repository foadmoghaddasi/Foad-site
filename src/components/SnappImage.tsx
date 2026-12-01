import { useState } from "react";
import { Gallery } from "iconsax-react";
import { useLanguage } from "../context/LanguageContext";
import { snappContent } from "../content/snapp";
import { snappAssets, type SnappAssetKey } from "../content/snapp-assets";
import "./SnappImage.css";

const SnappImage = ({ asset, priority = false, thumbnail = false, compact = false }: {
  asset: SnappAssetKey;
  priority?: boolean;
  thumbnail?: boolean;
  compact?: boolean;
}) => {
  const { language } = useLanguage();
  const content = snappContent[language];
  const image = snappAssets[asset];
  const text = content.images[asset];
  const [failedSource, setFailedSource] = useState<string>();
  const isTemporary = image.temporary && image.src !== failedSource;
  const sizes = thumbnail
    ? "(min-width: 768px) 360px, calc(100vw - 32px)"
    : compact
      ? "min(20rem, 44svh, calc(100vw - 32px))"
      : asset === "cover"
      ? "(min-width: 900px) 480px, calc(100vw - 40px)"
      : "(min-width: 900px) 740px, calc(100vw - 40px)";

  return (
    <figure className={`snapp-image${thumbnail ? " snapp-image-thumbnail" : ""}${compact ? " snapp-image-compact" : ""}${isTemporary ? " snapp-image-temporary" : ""}`}>
      <div className="snapp-image-frame">
        {image.src && image.src !== failedSource ? (
          <picture>
            {image.avifSrcSet && <source type="image/avif" srcSet={image.avifSrcSet} sizes={sizes} />}
            <img
              src={image.src}
              srcSet={image.webpSrcSet}
              sizes={sizes}
              alt={isTemporary ? `${content.temporaryImage.alt}${text.label}` : text.alt}
              width={image.width}
              height={image.height}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              decoding="async"
              onError={() => setFailedSource(image.src)}
            />
          </picture>
        ) : (
          <div className="snapp-image-placeholder">
            <Gallery size="32" color="currentColor" variant="Broken" aria-hidden="true" />
            <span>{text.label}</span>
            <small>{content.placeholder}</small>
          </div>
        )}
      </div>
      {!thumbnail && (
        <figcaption>
          {isTemporary ? (
            <>
              <span className="snapp-image-temporary-label">{content.temporaryImage.label}</span>
              {content.temporaryImage.caption}
            </>
          ) : text.caption}
        </figcaption>
      )}
    </figure>
  );
};

export default SnappImage;
