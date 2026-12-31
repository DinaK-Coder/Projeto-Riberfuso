import Image from "next/image";
import { HeroCopy } from "./HeroCopy";
import type { SiteContent } from "@/lib/site";

function HeroPhoto() {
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

/** Texto e foto já vêm no HTML; a entrada animada é só CSS (globals.css). */
export function Hero({ site }: { site: SiteContent }) {
  return (
    <section
      id="inicio"
      aria-labelledby="hero-heading"
      data-hero-state="ready"
      className="hero theme-lock-dark relative isolate flex flex-col justify-center overflow-hidden bg-void"
    >
      <HeroPhoto />

      <div className="hero-shell relative z-[1]">
        <HeroCopy site={site} />
      </div>
    </section>
  );
}
