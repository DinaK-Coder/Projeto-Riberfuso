import { storeAddress, type Store } from "@/lib/stores";

/** O CEP fica inteiro na mesma linha. */
export function StoreAddress({ store }: { store: Store }) {
  const [address, zip] = storeAddress(store).split(" · ");
  return (
    <>
      {address}
      {zip ? (
        <>
          {" · "}
          <span className="whitespace-nowrap">{zip}</span>
        </>
      ) : null}
    </>
  );
}
