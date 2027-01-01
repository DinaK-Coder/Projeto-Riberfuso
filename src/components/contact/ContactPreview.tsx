import Link from "next/link";
import { getContactInfo } from "@/lib/firebase/content";
import { WhatsappList } from "./WhatsappList";

export async function ContactPreview() {
  const contact = await getContactInfo();
  return (
    <section
      id="contato-preview"
      aria-labelledby="contact-preview-heading"
      className="home-contact section-invert"
    >
      <div className="home-inner home-contact-copy">
        <div>
          <h2
            id="contact-preview-heading"
            className="font-display text-display-lg text-ice"
          >
            Fale com a Riberfuso
          </h2>
          <p className="mt-4 max-w-xl text-body-md text-mute sm:text-body-lg">
            Consulte estoque e peça orçamento pelo WhatsApp.
          </p>
          <Link href="/contato" className="contact-card-cta mt-7 inline-flex justify-center">
            Ver contato completo
          </Link>
        </div>
        <WhatsappList contact={contact} />
      </div>
    </section>
  );
}
