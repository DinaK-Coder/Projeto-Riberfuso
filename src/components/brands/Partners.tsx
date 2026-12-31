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
      className="section-atmosphere section-atmosphere-steel section-invert section-divider-top relative overflow-x-hidden bg-steel px-6 py-16 sm:px-10 lg:px-16 lg:py-20"
    >
      <div className="mb-10 max-w-3xl lg:mb-12">
        <h2
          id="partners-heading"
          className="font-display text-display-lg text-ice uppercase"
        >
          Grandes marcas
        </h2>
        <p className="mt-5 max-w-xl text-body-md text-mute sm:text-body-lg">
          Bosch Professional em máquinas e ferramentas elétricas, e outras marcas
          para completar o serviço.
        </p>
      </div>

      <BoschFeature brand={featuredBrand} />

      <div className="mt-12 lg:mt-14">
        <BrandStrip brands={secondaryBrands} reducedMotion={reduced} />
      </div>
    </section>
  );
}
