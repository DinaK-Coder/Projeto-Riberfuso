const items = [
  {
    title: "Desde 1991",
    detail: "Em Poços de Caldas",
  },
  {
    title: "Atacado e varejo",
    detail: "Profissionais, empresas e consumidores",
  },
  {
    title: "Duas lojas",
    detail: "Vila Nova e Centro",
  },
  {
    title: "Pelo WhatsApp",
    detail: "Estoque e orçamento",
  },
];

export function CredibilityStrip() {
  return (
    <section
      aria-label="Por que a Riberfuso"
      className="border-y border-ice/12 bg-panel px-6 sm:px-10 lg:px-16"
    >
      <ul className="mx-auto grid max-w-[90rem] grid-cols-2 gap-x-6 lg:grid-cols-4">
        {items.map((item) => (
          <li
            key={item.title}
            className="flex h-auto min-h-0 flex-col justify-start py-4 sm:py-5 lg:py-6"
          >
            <p className="text-lg font-semibold leading-snug text-ice sm:text-xl">
              {item.title}
            </p>
            <p className="mt-1 text-[0.9375rem] leading-normal text-mute">
              {item.detail}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
