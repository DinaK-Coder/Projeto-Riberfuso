"use client";

import Image from "next/image";
import { featuredBrand, secondaryBrands } from "@/lib/brands";
import { useReducedMotionPreference } from "@/lib/use-reduced-motion";
import { BrandStrip } from "./BrandStrip";

export function Partners() {
  const reduced = useReducedMotionPreference();

  return (
    <section id="marcas" aria-labelledby="partners-heading" className="home-brands">
      <div className="home-bosch section-invert">
        <div className="home-bosch-photo" aria-hidden>
          <Image
            src="/inicio/esmerilhadeira-clara.webp"
            alt=""
            fill
            quality={60}
            sizes="(max-width: 1023px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <div className="home-inner home-bosch-copy">
          <h2 id="partners-heading" className="font-display text-display-lg text-ice">
            Grandes marcas
          </h2>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={featuredBrand.logoSrc}
            alt={featuredBrand.name}
            loading="lazy"
            className="home-bosch-logo"
          />
          <p className="max-w-xl text-body-md text-mute sm:text-body-lg">
            {featuredBrand.description}
          </p>
        </div>
      </div>
      <BrandStrip brands={secondaryBrands} reducedMotion={reduced} />
    </section>
  );
}
