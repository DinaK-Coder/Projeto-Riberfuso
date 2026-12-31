import type { Brand } from "@/lib/brands";
import { BrandLogo } from "./BrandLogo";

type BoschFeatureProps = {
  brand: Brand;
};

export function BoschFeature({ brand }: BoschFeatureProps) {
  const title = brand.title ?? brand.name;

  return (
    <article className="partner-feature relative overflow-hidden border border-ice/10">
      <span className="absolute inset-y-0 left-0 w-[3px] bg-signal" aria-hidden />
      <span
        className="pointer-events-none absolute -right-16 top-[-40%] h-64 w-64 rounded-full bg-signal/10 blur-3xl"
        aria-hidden
      />

      <div className="relative flex flex-col gap-6 px-6 py-7 pl-7 sm:px-8 sm:py-8 sm:pl-9 lg:flex-row lg:items-center lg:gap-12 lg:px-10 lg:py-9 lg:pl-11">
        <div className="partner-feature-plate flex h-36 w-full min-w-0 max-w-[20.5rem] shrink-0 items-center justify-center overflow-hidden px-3 ring-1 ring-black/10 sm:h-44 sm:max-w-[22rem] sm:px-5">
          <BrandLogo brand={brand} featured />
        </div>

        <div className="min-w-0 flex-1">
          <p className="font-display text-display-md text-ice uppercase">
            {title}
          </p>
          <p className="mt-3 inline-flex w-fit border border-ice/15 px-3 py-1 font-body text-kicker text-mute uppercase">
            {brand.classification}
          </p>
          <p className="mt-5 max-w-3xl text-body-md text-mute sm:text-body-lg">
            {brand.description}
          </p>
          {brand.highlight ? (
            <p className="font-display mt-5 max-w-3xl text-lg leading-snug font-bold text-ice sm:text-xl">
              {brand.highlight}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
