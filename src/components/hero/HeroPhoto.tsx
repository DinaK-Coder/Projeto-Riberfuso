import { getImageProps } from "next/image";

/** No celular entra o recorte em pé; no computador, o deitado. */
export function HeroPhoto() {
  const common = { alt: "", quality: 60, sizes: "100vw" } as const;
  const wide = getImageProps({
    ...common,
    src: "/inicio/abertura-clara.webp",
    width: 1480,
    height: 1200,
  }).props;
  const { alt, ...tall } = getImageProps({
    ...common,
    src: "/inicio/abertura-celular-clara.webp",
    width: 1000,
    height: 747,
  }).props;

  return (
    <div className="hero-photo" aria-hidden>
      <picture>
        <source media="(min-width: 1024px)" srcSet={wide.srcSet} sizes="55vw" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...tall} alt={alt} loading="eager" fetchPriority="high" />
      </picture>
    </div>
  );
}
