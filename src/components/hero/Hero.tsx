import Image from "next/image";
import { HeroCopy } from "./HeroCopy";
import { HERO_BOSCH_PANELS } from "./heroPanels";
import type { SiteContent } from "@/lib/site";

/** `false` volta à abertura anterior, com quatro fotos lado a lado. */
const SINGLE_PHOTO = true;

function SinglePhoto() {
  return (
    <div className="hero-single pointer-events-none" aria-hidden>
      <div className="hero-photo-motion absolute inset-0">
        <Image
          src="/hero/abertura-parafusos.webp"
          alt=""
          fill
          priority
          quality={60}
          sizes="(max-width: 1023px) 100vw, 66vw"
          className="object-cover"
        />
      </div>
    </div>
  );
}

function FourPhotos() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <div className="hero-photo-frame absolute inset-0">
        <div className="hero-photo-grid">
          {HERO_BOSCH_PANELS.map((panel, index) => (
            <div key={panel.src} className="hero-photo-panel">
              <div className="hero-photo-motion absolute inset-0">
                {/* Só a primeira fila do celular tem prioridade: quatro disputando atrasam todas. */}
                <Image
                  src={panel.src}
                  alt=""
                  fill
                  priority={index < 2}
                  loading={index < 2 ? undefined : "eager"}
                  quality={60}
                  sizes="(max-width: 1023px) 48vw, 25vw"
                  className={`hero-photo object-cover ${panel.positionClass}`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="hero-gradient-protect absolute inset-0" />
      <div className="absolute inset-0 bg-gradient-to-t from-void/45 via-transparent to-void/10" />
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_65%_50%_at_80%_15%,rgba(232,48,56,0.06),transparent_58%),radial-gradient(ellipse_50%_40%_at_15%_90%,rgba(79,83,164,0.05),transparent_58%)]"
        aria-hidden
      />
    </div>
  );
}

/** Texto e fotos já vêm no HTML; a entrada animada é só CSS (globals.css). */
export function Hero({ site }: { site: SiteContent }) {
  return (
    <section
      id="inicio"
      aria-labelledby="hero-heading"
      data-hero-state="ready"
      data-single={SINGLE_PHOTO || undefined}
      className="hero theme-lock-dark relative isolate flex flex-col justify-center overflow-hidden bg-void"
    >
      {SINGLE_PHOTO ? <SinglePhoto /> : <FourPhotos />}

      <div className="hero-shell relative z-[1]">
        <HeroCopy site={site} />
      </div>
    </section>
  );
}
