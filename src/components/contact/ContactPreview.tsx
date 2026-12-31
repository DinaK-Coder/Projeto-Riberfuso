import Image from "next/image";
import Link from "next/link";
import { contactWhatsapps } from "@/lib/contact";
import { getContactInfo } from "@/lib/firebase/content";

export async function ContactPreview() {
  const contact = await getContactInfo();
  return (
    <section
      id="contato-preview"
      aria-labelledby="contact-preview-heading"
      className="home-contact section-invert"
    >
      <div className="home-contact-photo" aria-hidden>
        <Image
          src="/inicio/soquetes.webp"
          alt=""
          fill
          quality={60}
          sizes="(max-width: 1023px) 100vw, 60vw"
          className="object-cover"
        />
      </div>
      <div className="home-inner home-contact-copy">
        <h2
          id="contact-preview-heading"
          className="font-display text-display-lg text-ice"
        >
          Fale com a Riberfuso
        </h2>
        <p className="mt-4 max-w-xl text-body-md text-mute sm:text-body-lg">
          Consulte estoque e peça orçamento pelo WhatsApp.
        </p>
        <ul className="home-contact-list">
          {contactWhatsapps(contact).map((phone) => (
            <li key={phone.href}>
              <a href={phone.href} target="_blank" rel="noopener noreferrer">
                <span className="text-base text-mute">WhatsApp da {phone.unit}</span>
                <span className="text-xl font-semibold text-ice">{phone.display}</span>
              </a>
            </li>
          ))}
        </ul>
        <Link href="/contato" className="contact-card-cta mt-7 inline-flex justify-center">
          Ver contato completo
        </Link>
      </div>
    </section>
  );
}
