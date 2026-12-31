import {
  contactLandlines,
  contactWhatsapps,
  type ContactInfo,
} from "@/lib/contact";

export function ContactChannels({ contact }: { contact: ContactInfo }) {
  const socials = [
    { name: "Instagram", ...contact.social.instagram },
    { name: "Facebook", ...contact.social.facebook },
    { name: "YouTube", ...contact.social.youtube },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {contactWhatsapps(contact).map((phone) => (
        <article key={phone.href} className="contact-card">
          <h3 className="text-base text-mute">WhatsApp da {phone.unit}</h3>
          <a
            href={phone.href}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-card-link contact-card-number"
          >
            {phone.display}
          </a>
        </article>
      ))}

      <article className="contact-card sm:col-span-2">
        <dl className="divide-y divide-ice/15 text-body-md">
          {contactLandlines(contact).map((phone) => (
            <div key={phone.href} className="contact-row">
              <dt>Telefone da {phone.unit}</dt>
              <dd>
                <a href={phone.href}>{phone.display}</a>
              </dd>
            </div>
          ))}
          <div className="contact-row">
            <dt>E-mail</dt>
            <dd>
              <a href={contact.email.href}>{contact.email.display}</a>
            </dd>
          </div>
          {socials.map((social) => (
            <div key={social.name} className="contact-row">
              <dt>{social.name}</dt>
              <dd>
                <a href={social.href} target="_blank" rel="noopener noreferrer">
                  {social.handle}
                </a>
              </dd>
            </div>
          ))}
          <div className="contact-row">
            <dt>Horário</dt>
            <dd className="py-2.5">{contact.hoursNote}</dd>
          </div>
        </dl>
      </article>
    </div>
  );
}
