"use client";

import { Suspense, lazy, useEffect, useId, useRef, useState } from "react";

/** O menu e a biblioteca de animação só são baixados quando alguém vai usá-los. */
const loadPanel = () =>
  import("./CatalogSuggestionPanel").catch(() => ({
    // Sem internet na hora do clique, o menu não abre, mas a busca continua funcionando.
    default: () => <></>,
  }));
const CatalogSuggestionPanel = lazy(loadPanel);

type CatalogSuggestionCascadeProps = {
  onSelect: (description: string) => void;
  onSelectCategory: (categoryId: string) => void;
};

export function CatalogSuggestionCascade({
  onSelect,
  onSelectCategory,
}: CatalogSuggestionCascadeProps) {
  const [open, setOpen] = useState(false);
  const [wanted, setWanted] = useState(false);
  const menuId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointer = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative mt-3" data-catalog-suggestions>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onPointerEnter={() => void loadPanel()}
        onFocus={() => void loadPanel()}
        onClick={() => {
          setWanted(true);
          setOpen((value) => !value);
        }}
        className={`inline-flex min-h-10 items-center gap-2 border px-3 font-body text-[0.75rem] font-semibold tracking-[0.08em] uppercase transition-[border-color,color,background-color] duration-200 focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none ${
          open
            ? "border-signal text-signal"
            : "border-ice/20 text-ice hover:border-signal hover:text-signal"
        }`}
      >
        Sugestões
        <svg
          viewBox="0 0 16 16"
          className={`h-3 w-3 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          fill="none"
          aria-hidden
        >
          <path
            d="M3 6l5 5 5-5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {wanted ? (
        <Suspense fallback={null}>
          <CatalogSuggestionPanel
            id={menuId}
            open={open}
            onClose={() => setOpen(false)}
            onSelect={onSelect}
            onSelectCategory={onSelectCategory}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
