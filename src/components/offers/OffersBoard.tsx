"use client";

import Image from "next/image";
import Link from "next/link";
import {
  formatOfferValidUntil,
  offerQuoteMessage,
  type Offer,
} from "@/lib/offers";
import { useQuote } from "@/components/quote/QuoteProvider";

/** Só o logo na Bosch, para não ilustrar a marca com foto de outra. */
const OFFER_IMAGES: Record<string, { src: string; logo?: boolean }> = {
  atacado: { src: "/linhas/porcas-arruelas.webp" },
  bosch: { src: "/brands/bosch.svg", logo: true },
  catalogo: { src: "/linhas/parafusos.webp" },
};

function OfferImage({ id }: { id: string }) {
  const image = OFFER_IMAGES[id];
  if (!image) return null;
  return (
    <div className={`relative h-44 ${image.logo ? "bg-[#e7eaf1]" : "bg-navy"}`}>
      <Image
        src={image.src}
        alt=""
        fill
        unoptimized
        className={image.logo ? "object-contain px-12 py-10" : "object-cover"}
      />
    </div>
  );
}

function OfferCta({ offer }: { offer: Offer }) {
  const { openWithMessage } = useQuote();
  const className =
    "inline-flex min-h-11 items-center font-body text-[0.8125rem] font-semibold tracking-[0.08em] text-signal uppercase transition-colors hover:text-ice focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none";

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
    <ul className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {offers.map((offer) => {
        const until = formatOfferValidUntil(offer.validUntil);
        return (
          <li key={offer.id}>
            <article className="flex h-full flex-col border border-ice/10 bg-panel">
              <OfferImage id={offer.id} />
              <div className="flex flex-1 flex-col p-6">
              <h3 className="font-display text-xl font-extrabold text-ice uppercase sm:text-2xl">
                {offer.title}
              </h3>
              <p className="mt-3 flex-1 text-body-md text-mute">{offer.summary}</p>
              {until ? (
                <p className="mt-4 text-[0.8125rem] text-mute">Válida até {until}</p>
              ) : null}
              <div className="mt-5">
                <OfferCta offer={offer} />
              </div>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
