import { ContactChannels } from "./ContactChannels";
import { WhatsappList } from "./WhatsappList";
import { StoreRow } from "@/components/stores/StoreRow";
import { getContactInfo, getStores } from "@/lib/firebase/content";

export async function ContactPageContent() {
  const [stores, contact] = await Promise.all([
    getStores(),
    getContactInfo(),
  ]);
  return (
    <>
      <section className="steel-masthead section-invert">
        <div className="home-inner contact-top">
          <div>
            <h1 className="font-display text-display-lg text-ice">
              Fale com a Riberfuso
            </h1>
            <p className="mt-3 max-w-xl text-body-md text-mute sm:text-body-lg">
              Peça o orçamento pelo WhatsApp, ligue ou visite uma das duas lojas
              em Poços de Caldas.
            </p>
          </div>
          <WhatsappList contact={contact} />
        </div>
      </section>

      <section aria-labelledby="contact-stores" className="steel-page contact-stores">
        <div className="home-inner">
          <h2 id="contact-stores" className="font-display text-display-lg text-ice">
            Nossas lojas
          </h2>
          <div className="store-rows mt-8 lg:mt-10">
            {stores.map((store) => (
              <StoreRow key={store.id} store={store} showMap />
            ))}
          </div>
          <h2 className="mt-16 font-display text-display-md text-ice lg:mt-24">
            E-mail e redes
          </h2>
          <ContactChannels contact={contact} />
        </div>
      </section>
    </>
  );
}
