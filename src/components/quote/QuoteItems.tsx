"use client";

import { useQuote } from "./QuoteProvider";

const step =
  "inline-flex h-11 w-11 items-center justify-center text-lg text-ice transition-colors hover:text-signal disabled:opacity-35 focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none";

/** Itens marcados no catálogo, com quantidade. Sem preço e sem estoque. */
export function QuoteItems() {
  const { items, setQuantity, removeItem } = useQuote();
  if (items.length === 0) return null;

  return (
    <ul className="mb-6 border-t border-ice/10" aria-label="Itens do pedido">
      {items.map((item) => (
        <li key={item.code} className="border-b border-ice/10 py-3">
          <p className="break-words text-body-md leading-snug text-ice">{item.name}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
            <div className="flex border border-ice/20">
              <button
                type="button"
                className={step}
                aria-label={`Diminuir ${item.name}`}
                disabled={item.quantity <= 1}
                onClick={() => setQuantity(item.code, item.quantity - 1)}
              >
                −
              </button>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={99999}
                key={item.quantity}
                defaultValue={item.quantity}
                onBlur={(event) => {
                  setQuantity(item.code, Number(event.target.value));
                  if (!Number(event.target.value)) event.target.value = "1";
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") event.currentTarget.blur();
                }}
                aria-label={`Quantidade de ${item.name}`}
                className="h-11 w-16 border-x border-ice/20 bg-transparent text-center text-body-md text-ice outline-none [appearance:textfield] focus:bg-steel/40 [&::-webkit-inner-spin-button]:appearance-none"
              />
              <button
                type="button"
                className={step}
                aria-label={`Aumentar ${item.name}`}
                onClick={() => setQuantity(item.code, item.quantity + 1)}
              >
                +
              </button>
            </div>
            <span className="text-[0.8125rem] text-mute">Cód. {item.code}</span>
            <button
              type="button"
              onClick={() => removeItem(item.code)}
              aria-label={`Remover ${item.name}`}
              className="ml-auto min-h-11 text-[0.875rem] text-mute underline underline-offset-4 hover:text-signal focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none"
            >
              Remover
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
