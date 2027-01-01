import Image from "next/image";
import Link from "next/link";
import {
  storeEmbedUrl,
  storeLandlines,
  storePath,
  storeWhatsapp,
  type Store,
} from "@/lib/stores";
import { StoreAddress } from "./StoreAddress";

/** Foto grande e texto direto no fundo, sem cartão. */
export function StoreRow({
  store,
  nearest = false,
  showMap = false,
}: {
  store: Store;
  nearest?: boolean;
  showMap?: boolean;
}) {
  const whatsapp = storeWhatsapp(store);
  const name = `${store.typeLabel} ${store.name}`;

  return (
    <article className="store-row" data-store-id={store.id}>
      <div className="store-row-photo">
        <Image
          src={store.photoSrc}
          alt={store.photoAlt}
          fill
          sizes="(max-width: 1023px) 100vw, 60vw"
          className="object-cover"
        />
      </div>
      <div className="store-row-copy">
        <p className="text-base text-mute">
          {store.typeLabel}
          {nearest ? <strong className="ml-3 text-ice">Unidade mais próxima</strong> : null}
        </p>
        <h3 className="font-display text-display-md text-ice">{store.name}</h3>
        <p className="mt-3 text-body-lg text-ice">
          <StoreAddress store={store} />
        </p>
        <p className="mt-3 text-base text-mute">{store.hours}</p>
        <p className="mt-1 text-[0.875rem] text-mute">{store.hoursNote}</p>
        <p className="mt-3 flex flex-wrap gap-x-6">
          {storeLandlines(store).map((phone) => (
            <a
              key={phone.href}
              href={phone.href}
              className="inline-flex min-h-11 items-center text-lg font-semibold text-ice hover:text-signal"
            >
              {phone.display}
            </a>
          ))}
        </p>
        <div className="store-row-actions">
          <a
            href={store.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="store-card-cta"
            aria-label={`Traçar rota para ${name}`}
          >
            Traçar rota
          </a>
          {whatsapp ? (
            <a
              href={whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              className="store-card-cta store-card-cta--ghost"
              aria-label={`Falar com a ${name} no WhatsApp`}
            >
              Falar no WhatsApp
            </a>
          ) : null}
          <Link href={storePath(store)} className="store-card-more">
            Página da unidade
          </Link>
        </div>
        {showMap ? (
          <div className="store-row-map">
            <iframe
              title={`Mapa da ${name} em ${store.city}`}
              src={storeEmbedUrl(store)}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
            />
          </div>
        ) : null}
      </div>
    </article>
  );
}
