"use client";

import { useQuote } from "./QuoteProvider";

/** Atalho fixo para a lista. Só aparece quando há itens marcados. */
export function QuoteListButton() {
  const { items, open, setOpen } = useQuote();
  if (items.length === 0 || open) return null;

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 inline-flex min-h-12 items-center gap-3 bg-signal px-5 font-body text-[0.8125rem] font-semibold tracking-[0.08em] text-white uppercase shadow-[0_10px_30px_rgba(0,0,0,0.4)] transition-colors hover:bg-[#c4242c] focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-void focus-visible:outline-none sm:right-8"
    >
      Ver orçamento
      <span className="inline-flex h-7 min-w-7 items-center justify-center bg-white px-1.5 text-[#c4242c]">
        {items.length}
        <span className="sr-only">{items.length === 1 ? " item" : " itens"}</span>
      </span>
    </button>
  );
}
