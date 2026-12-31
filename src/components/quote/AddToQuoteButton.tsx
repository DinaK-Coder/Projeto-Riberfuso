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
      className={`inline-flex min-h-11 rounded-md min-w-[7.5rem] items-center justify-center border px-3 text-[0.9375rem] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none ${
        added
          ? "border-signal bg-signal text-white hover:bg-[#a81d25]"
          : "border-ice/25 text-ice hover:border-signal hover:text-signal"
      }`}
    >
      {added ? "✓ Na lista" : "Adicionar"}
    </button>
  );
}
