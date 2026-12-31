"use client";

import { useEffect, useRef, useState } from "react";
import type { Brand } from "@/lib/brands";
import { brandAlt } from "@/lib/brands";

type BrandLogoProps = {
  brand: Brand;
  featured?: boolean;
};

export function BrandLogo({ brand, featured = false }: BrandLogoProps) {
  const [failed, setFailed] = useState(!brand.assetReady);
  const imageRef = useRef<HTMLImageElement>(null);

  // A imagem vem no HTML e pode falhar antes de o React ouvir o onError.
  useEffect(() => {
    const image = imageRef.current;
    if (image?.complete && image.naturalWidth === 0) setFailed(true);
  }, []);

  const well = featured
    ? "flex h-full w-full min-w-0 items-center justify-center px-3 py-3 sm:px-4"
    : "flex h-full w-full items-center justify-center px-2 py-1.5";

  const imageClass = featured
    ? "max-h-[4.75rem] w-auto max-w-full object-contain object-center drop-shadow-[0_1px_1px_rgba(15,22,36,0.35)] sm:max-h-[6.5rem]"
    : "h-[3.85rem] w-auto max-w-[94%] object-contain object-center drop-shadow-[0_1px_1px_rgba(15,22,36,0.35)]";

  const labelClass =
    "brand-wordmark font-display font-semibold tracking-[0.08em] uppercase " +
    (featured ? "text-4xl" : "text-[1.35rem] leading-none");

  if (failed) {
    return (
      <span className={well}>
        <span className={labelClass}>{brand.name}</span>
      </span>
    );
  }

  return (
    <span className={well}>
      {/* Official files only — no invert, brightness, or fill hacks on the source artwork. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imageRef}
        src={brand.logoSrc}
        alt={brandAlt(brand)}
        className={imageClass}
        loading={featured ? "eager" : "lazy"}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    </span>
  );
}
