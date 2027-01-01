import Image from "next/image";
import Link from "next/link";
import { aboutPhotos, aboutStory } from "@/lib/history";

const [archive, ...stores] = aboutPhotos;

/** Texto e fotos direto no fundo de aço. A foto antiga é pequena e não deve ser ampliada. */
export function History() {
  return (
    <>
      <section aria-labelledby="sobre-heading" className="steel-page about-story">
        <div className="home-inner about-story-grid">
          <div className="max-w-2xl">
            <h2
              id="sobre-heading"
              className="font-display text-display-lg text-ice"
            >
              {aboutStory.title}
            </h2>
            <div className="mt-6 space-y-5">
              {aboutStory.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-body-md text-mute sm:text-body-lg">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
          <figure className="about-archive forma">
            <Image
              src={archive.src}
              alt={archive.alt}
              width={archive.width}
              height={archive.height}
              unoptimized
              className="h-auto w-full"
            />
            <figcaption className="mt-3 text-base text-mute">
              <strong className="font-semibold text-ice">{archive.title}.</strong>{" "}
              {archive.caption}
            </figcaption>
          </figure>
        </div>
      </section>

      <section aria-labelledby="sobre-lojas" className="about-stores">
        <div className="home-inner">
          <h2 id="sobre-lojas" className="font-display text-display-lg text-ice">
            As lojas de hoje
          </h2>
          <p className="mt-3 max-w-xl text-body-md text-mute sm:text-body-lg">
            {aboutStory.closing}
          </p>
          <div className="store-rows mt-8 lg:mt-10">
            {stores.map((photo) => (
              <figure key={photo.id} className="store-row">
                <div className="store-row-photo">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 1023px) 100vw, 60vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="store-row-copy">
                  <p className="text-base text-mute">{photo.era}</p>
                  <h3 className="font-display text-display-md text-ice">
                    {photo.title}
                  </h3>
                  <p className="mt-3 max-w-md text-body-lg text-mute">
                    {photo.caption}
                  </p>
                  {photo.href ? (
                    <Link href={photo.href} className="store-card-more mt-3">
                      Página da unidade
                    </Link>
                  ) : null}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
