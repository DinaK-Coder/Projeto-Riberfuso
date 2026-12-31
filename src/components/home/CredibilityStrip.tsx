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
    <ul aria-label="Por que a Riberfuso" className="hero-facts">
      {items.map((item) => (
        <li key={item.title}>
          <p className="text-lg font-semibold leading-snug">{item.title}</p>
          <p className="mt-0.5 text-[0.9375rem] leading-normal opacity-85">
            {item.detail}
          </p>
        </li>
      ))}
    </ul>
  );
}
