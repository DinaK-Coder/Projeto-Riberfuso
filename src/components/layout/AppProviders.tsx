"use client";

import { QuoteDrawer } from "@/components/quote/QuoteDrawer";
import { QuoteListButton } from "@/components/quote/QuoteListButton";
import { QuoteProvider } from "@/components/quote/QuoteProvider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QuoteProvider>
      {children}
      <QuoteListButton />
      <QuoteDrawer />
    </QuoteProvider>
  );
}
