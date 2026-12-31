"use client";

import { useQuote } from "./QuoteProvider";

export function AddToQuoteButton({ code, name }: { code: string; name: string }) {
  const { items, addItem, removeItem } = useQuote();
  const added = items.some((item) => item.code === code);
  return (
    <button
      type="button"
      aria-pressed={added}
      aria-label={`${name}: adicionar ao orçamento`}
      onClick={() => (added ? removeItem(code) : addItem({ code, name }))}
      className={`inline-flex min-h-11 min-w-[7.5rem] items-center justify-center border px-3 font-body text-[0.75rem] font-semibold tracking-[0.08em] uppercase transition-colors focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none ${
        added
          ? "border-signal bg-signal text-white hover:bg-[#c4242c]"
          : "border-signal/60 text-ice hover:border-signal hover:text-signal"
      }`}
    >
      {added ? "✓ Na lista" : "Adicionar"}
    </button>
  );
}
