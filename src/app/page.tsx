import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { ContactPreview } from "@/components/contact/ContactPreview";
import { Hero } from "@/components/hero/Hero";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Stores } from "@/components/stores/Stores";
import "@/components/home/home.css";
import { getSiteContent } from "@/lib/firebase/content";

const Catalog = dynamic(() =>
  import("@/components/catalog/Catalog").then((module) => module.Catalog),
);
const Partners = dynamic(() =>
  import("@/components/brands/Partners").then((module) => module.Partners),
);

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const site = await getSiteContent();

  return (
    <>
      <SiteHeader />
      <main className="inicio">
        <Hero site={site} />
        <Catalog />
        <Partners />
        <Stores />
        <ContactPreview />
      </main>
      <SiteFooter />
    </>
  );
}
