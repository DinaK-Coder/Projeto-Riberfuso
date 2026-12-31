import { CredibilityStrip } from "@/components/home/CredibilityStrip";
import type { SiteContent } from "@/lib/site";
import { HeroCopy } from "./HeroCopy";
import { HeroPhoto } from "./HeroPhoto";

/** Texto e foto já vêm no HTML; a entrada animada é só CSS. */
export function Hero({ site }: { site: SiteContent }) {
  return (
    <section
      id="inicio"
      aria-labelledby="hero-heading"
      data-hero-state="ready"
      className="hero"
    >
      <HeroPhoto />
      <div className="hero-shell">
        <HeroCopy site={site} />
      </div>
      <CredibilityStrip />
    </section>
  );
}
