"use client";

import { useState } from "react";
import { FACETS, NO_FACETS, facetLabel, type FacetId, type FacetSelection } from "@/lib/catalog-details";

export function CatalogFilters({
  options,
  selected,
  onChange,
}: {
  options: Record<FacetId, { value: string; count: number }[]>;
  selected: FacetSelection;
  onChange: (next: FacetSelection) => void;
}) {
  const [open, setOpen] = useState(false);
  const active = FACETS.filter(({ id }) => selected[id]).length;
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="catalog-filters"
        onClick={() => setOpen(!open)}
        className="min-h-12 rounded-md border border-ice/20 bg-panel px-4 text-base font-semibold text-ice focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none sm:hidden"
      >
        {active ? `Filtros (${active})` : "Filtros"}
      </button>
      <div
        id="catalog-filters"
        role="group"
        aria-label="Filtros"
        className={`basis-full grid-cols-1 gap-3 sm:grid sm:grid-cols-3 lg:flex-1 lg:basis-0 ${open ? "grid" : "hidden"}`}
      >
        {FACETS.map(({ id, label, all }) => (
          <label key={id} className="block">
            <span className="sr-only">{label}</span>
            <select
              value={selected[id]}
              onChange={(event) => onChange({ ...selected, [id]: event.target.value })}
              disabled={options[id].length === 0}
              className={`min-h-12 rounded-md w-full border px-3 text-body-md text-ice outline-none focus:border-signal disabled:opacity-45 ${
                selected[id] ? "border-signal" : "border-ice/15"
              }`}
            >
              <option value="">{all}</option>
              {options[id].map(({ value, count }) => (
                <option key={value} value={value}>
                  {facetLabel(id, value)} ({count.toLocaleString("pt-BR")})
                </option>
              ))}
            </select>
          </label>
        ))}
        {active ? (
          <button
            type="button"
            onClick={() => onChange(NO_FACETS)}
            className="min-h-11 justify-self-start text-[0.875rem] text-ice underline underline-offset-4 hover:text-signal focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none"
          >
            Limpar filtros
          </button>
        ) : null}
      </div>
    </>
  );
}
