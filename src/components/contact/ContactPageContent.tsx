import { ContactChannels } from "./ContactChannels";
import { StoreCard } from "@/components/stores/StoreCard";
import { getContactInfo, getStores } from "@/lib/firebase/content";

export async function ContactPageContent() {
  const [stores, contact] = await Promise.all([
    getStores(),
    getContactInfo(),
  ]);
  return (
    <div className="bg-void">
      <section className="page-masthead section-invert bg-steel px-6 py-8 sm:px-10 lg:px-16 lg:py-12">
        <div className="mx-auto max-w-[90rem]">
          <h1 className="font-display text-display-lg max-w-4xl text-ice uppercase">
            Fale com a Riberfuso
          </h1>
          <p className="mt-3 max-w-2xl text-body-md text-mute sm:text-body-lg">
            Peça o orçamento pelo WhatsApp, ligue ou visite uma das duas lojas em
            Poços de Caldas.
          </p>
        </div>
      </section>

      <section className="section-atmosphere section-atmosphere-flow px-6 py-10 sm:px-10 lg:px-16 lg:py-16">
        <div className="mx-auto grid max-w-[90rem] gap-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-14">
          <div>
            <h2 className="font-display text-display-md text-ice uppercase">
              Canais de atendimento
            </h2>
            <div className="mt-6">
              <ContactChannels contact={contact} />
            </div>
          </div>

          <div>
            <h2 className="font-display text-display-md text-ice uppercase">
              Nossas lojas
            </h2>
            <div className="store-grid mt-6">
              {stores.map((store) => (
                <StoreCard key={store.id} store={store} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
