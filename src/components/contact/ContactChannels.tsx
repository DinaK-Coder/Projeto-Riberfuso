import type { ContactInfo } from "@/lib/contact";

/** E-mail e redes. WhatsApp fica no topo da página; telefone fixo, em cada loja. */
export function ContactChannels({ contact }: { contact: ContactInfo }) {
  const channels = [
    { name: "E-mail", href: contact.email.href, label: contact.email.display },
    ...Object.entries({
      Instagram: contact.social.instagram,
      Facebook: contact.social.facebook,
      YouTube: contact.social.youtube,
    }).map(([name, { href, handle }]) => ({ name, href, label: handle })),
  ];

  return (
    <dl className="contact-channels">
      {channels.map(({ name, href, label }) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>
            <a
              href={href}
              {...(name === "E-mail" ? {} : { target: "_blank", rel: "noopener noreferrer" })}
            >
              {label}
            </a>
          </dd>
        </div>
      ))}
    </dl>
  );
}
