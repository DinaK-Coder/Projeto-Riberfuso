"use client";

import { featuredBrand, secondaryBrands } from "@/lib/brands";
import { useReducedMotionPreference } from "@/lib/use-reduced-motion";
import { BoschFeature } from "./BoschFeature";
import { BrandStrip } from "./BrandStrip";

export function Partners() {
  const reduced = useReducedMotionPreference();

  return (
    <section
      id="marcas"
      aria-labelledby="partners-heading"
      className="section-atmosphere border-t border-ice/12 bg-panel px-6 py-16 sm:px-10 lg:px-16 lg:py-20"
    >
      <div className="mx-auto max-w-[90rem]">
        <div className="forma-texto mb-10 max-w-3xl lg:mb-12">
          <h2
            id="partners-heading"
            className="font-display text-display-lg text-ice"
          >
            Grandes marcas
          </h2>
        </div>

        <BoschFeature brand={featuredBrand} />

        <div className="mt-12 lg:mt-14">
          <BrandStrip brands={secondaryBrands} reducedMotion={reduced} />
        </div>
      </div>
    </section>
  );
}
