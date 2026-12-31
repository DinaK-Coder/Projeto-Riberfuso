"use client";

import { useMemo } from "react";
import type { CatalogProduct } from "@/lib/catalog";
import type { CatalogGroup } from "@/lib/catalog-groups";

/** Os subgrupos da linha aberta. No celular, somem depois da escolha para a lista ficar à vista. */
export function CatalogGroups({
  line,
  groups,
  found,
  selected,
  onSelect,
}: {
  line: string;
  groups: CatalogGroup[];
  /** Itens da linha que combinam com a busca; `null` quando não há busca */
  found: CatalogProduct[] | null;
  selected: string;
  onSelect: (id: string) => void;
}) {
  const shown = useMemo(() => {
    if (!found) return groups;
    const counts = new Map<string, number>();
    for (const { s = "" } of found) counts.set(s, (counts.get(s) ?? 0) + 1);
    return groups
      .map((group) => ({ ...group, count: counts.get(group.id) ?? 0 }))
      .filter(({ id, count }) => count > 0 || id === selected);
  }, [groups, found, selected]);

  if (shown.length === 0) return null;

  return (
    <div
      role="group"
      aria-label={`Tipos em ${line}`}
      className={`mt-3 grid-cols-1 gap-2 min-[560px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 ${
        selected ? "hidden md:grid" : "grid"
      }`}
    >
      {shown.map(({ id, label, count }) => {
        const active = id === selected;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(active ? "" : id)}
            className={`flex min-h-12 items-center justify-between gap-2 border px-3 py-1.5 text-left text-[0.9375rem] leading-tight transition-colors focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none ${
              active
                ? "border-signal bg-signal text-white"
                : "border-ice/15 text-ice hover:border-ice/45"
            }`}
          >
            {label}
            <span className={`text-[0.875rem] tabular-nums ${active ? "text-white" : "text-mute"}`}>
              {count.toLocaleString("pt-BR")}
            </span>
          </button>
        );
      })}
    </div>
  );
}
