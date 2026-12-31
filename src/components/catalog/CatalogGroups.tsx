"use client";

import { useEffect, useMemo, useRef } from "react";
import type { CatalogProduct } from "@/lib/catalog";
import type { CatalogGroup } from "@/lib/catalog-groups";

/** Os subgrupos da linha aberta. No celular, deslizam em duas fileiras, para a lista ficar à vista. */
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

  // No celular o tipo escolhido pode estar fora da tela; a fileira desliza até ele.
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const active = row.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row.current && active) row.current.scrollLeft = active.offsetLeft - row.current.offsetLeft - 16;
  }, [selected]);

  if (shown.length === 0) return null;

  return (
    <div
      ref={row}
      role="group"
      aria-label={`Tipos em ${line}`}
      className="catalog-groups"
    >
      {shown.map(({ id, label, count }) => {
        const active = id === selected;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(active ? "" : id)}
            className={`flex min-h-12 shrink-0 items-center justify-between gap-3 rounded-md border px-3 py-1.5 text-left text-base leading-tight whitespace-nowrap sm:whitespace-normal transition-colors focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none ${
              active
                ? "border-signal bg-signal text-white"
                : "border-transparent bg-panel text-ice hover:border-ice/45"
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
