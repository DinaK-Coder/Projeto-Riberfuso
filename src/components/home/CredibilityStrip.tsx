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
      className="section-invert border-y border-ice/10 bg-steel"
    >
      <ul className="mx-auto grid max-w-[90rem] grid-cols-2 gap-px bg-ice/8 lg:grid-cols-4">
        {items.map((item) => (
          <li
            key={item.title}
            className="flex h-auto min-h-0 flex-col justify-start overflow-visible bg-void px-5 py-5 sm:px-8 lg:py-6"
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
