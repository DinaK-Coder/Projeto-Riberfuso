import { getStores } from "@/lib/firebase/content";
import { StoreDirectory } from "./StoreDirectory";

export async function Stores() {
  const stores = await getStores();
  return (
    <section
      id="lojas"
      aria-labelledby="stores-heading"
      className="section-atmosphere section-divider-top bg-void px-6 py-14 sm:px-10 lg:px-16 lg:py-20"
    >
      <div className="mx-auto max-w-[90rem]">
        <div className="forma-texto max-w-3xl">
          <h2
            id="stores-heading"
            className="font-display text-display-lg text-ice"
          >
            Nossas lojas
          </h2>
          <p className="mt-5 max-w-xl text-body-md text-mute sm:text-body-lg">
            Matriz na Vila Nova e Filial no Centro, em Poços de Caldas.
          </p>
        </div>

        <div className="mt-8 lg:mt-10">
          <StoreDirectory stores={stores} />
        </div>
      </div>
    </section>
  );
}
