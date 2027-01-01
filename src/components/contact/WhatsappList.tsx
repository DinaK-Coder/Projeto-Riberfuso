import { contactWhatsapps, type ContactInfo } from "@/lib/contact";

/** Os WhatsApp das lojas, em linhas grandes sobre o azul. */
export function WhatsappList({ contact }: { contact: ContactInfo }) {
  return (
    <ul className="home-contact-list">
      {contactWhatsapps(contact).map((phone) => (
        <li key={phone.href}>
          <a href={phone.href} target="_blank" rel="noopener noreferrer">
            <span className="text-base text-mute">WhatsApp da {phone.unit}</span>
            <span className="text-2xl font-semibold text-ice lg:text-[2rem]">
              {phone.display}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
