"use client";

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
  const active = FACETS.some(({ id }) => selected[id]);
  return (
    <div role="group" aria-label="Filtros" className="mt-6 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
      {FACETS.map(({ id, label, all }) => (
        <label key={id} className="block">
          <span className="font-body text-kicker text-mute uppercase">{label}</span>
          <select
            value={selected[id]}
            onChange={(event) => onChange({ ...selected, [id]: event.target.value })}
            disabled={options[id].length === 0}
            className={`mt-2 min-h-12 w-full border px-3 text-body-md text-ice outline-none focus:border-signal disabled:opacity-45 ${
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
  );
}
