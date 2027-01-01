"use client";

import Image from "next/image";
import Link from "next/link";
import {
  formatOfferValidUntil,
  offerQuoteMessage,
  type Offer,
} from "@/lib/offers";
import { useQuote } from "@/components/quote/QuoteProvider";

/** Na Bosch, o logo sobre o aço escovado, porque a foto da serra já abre a página. */
const OFFER_IMAGES: Record<string, { src: string; logo?: boolean }> = {
  atacado: { src: "/linhas/parafusos.webp" },
  bosch: { src: "/brands/bosch.svg", logo: true },
  catalogo: { src: "/linhas/porcas-arruelas.webp" },
};

function OfferImage({ id }: { id: string }) {
  const image = OFFER_IMAGES[id];
  if (!image) return null;
  return (
    <div className={`offer-photo${image.logo ? " offer-photo--logo" : ""}`}>
      <Image
        src={image.src}
        alt=""
        fill
        unoptimized
        className={image.logo ? "object-contain p-[14%]" : "object-cover"}
      />
    </div>
  );
}

function OfferCta({ offer }: { offer: Offer }) {
  const { openWithMessage } = useQuote();
  const className =
    "inline-flex min-h-11 items-center text-[0.9375rem] font-semibold text-[var(--signal-text)] underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none";

  if (offer.cta === "quote") {
    return (
      <button
        type="button"
        className={className}
        onClick={() => openWithMessage(offerQuoteMessage(offer))}
      >
        {offer.ctaLabel}
      </button>
    );
  }

  if (offer.href) {
    return (
      <Link href={offer.href} className={className}>
        {offer.ctaLabel}
      </Link>
    );
  }

  return null;
}

export function OffersBoard({ offers }: { offers: Offer[] }) {
  if (!offers.length) {
    return (
      <p className="mt-8 max-w-xl text-body-md text-mute">
        Nenhuma oferta no ar neste momento. Fale no WhatsApp para consultar
        condições do dia no balcão.
      </p>
    );
  }

  return (
    <ul className="offer-list">
      {offers.map((offer) => {
        const until = formatOfferValidUntil(offer.validUntil);
        return (
          <li key={offer.id} className="offer forma">
            <OfferImage id={offer.id} />
            <div className="offer-copy">
              <h3 className="font-display text-xl font-semibold text-ice sm:text-2xl">
                {offer.title}
              </h3>
              <p className="mt-2 max-w-xl text-body-md text-mute">{offer.summary}</p>
              {until ? (
                <p className="mt-2 text-[0.875rem] text-mute">Válida até {until}</p>
              ) : null}
              <div className="mt-2">
                <OfferCta offer={offer} />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
