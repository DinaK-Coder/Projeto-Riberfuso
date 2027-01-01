import type { Metadata } from "next";
import "@/components/home/home.css";
import "@/components/layout/steel.css";
import { ContactPageContent } from "@/components/contact/ContactPageContent";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contato em Poços de Caldas",
  description: `Fale com a ${site.name} em ${site.city}. WhatsApp, telefone e rotas para a Matriz Vila Nova e a Filial Centro.`,
  alternates: { canonical: "/contato" },
};

export default function ContatoPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <ContactPageContent />
      </main>
      <SiteFooter />
    </>
  );
}
