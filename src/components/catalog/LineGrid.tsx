"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { buildCatalogUrl } from "@/lib/catalog-url";
import { categories } from "@/lib/categories";

/** Da linha com mais itens para a com menos; Diversos fica por último. */
const LINES = [...categories].sort((a, b) => {
  if (a.id === "outros") return 1;
  if (b.id === "outros") return -1;
  return b.productCount - a.productCount;
});

export function LineGrid() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <ul id="linhas" className="line-grid" data-open={open}>
        {LINES.map((line, index) => (
          <li
            key={line.id}
            className={`grid ${index === 0 ? "line-tile-main" : ""}`}
          >
            <Link href={buildCatalogUrl({ categoria: line.id })} className="line-tile">
              {/* As fotos já estão no tamanho da tela e comprimidas. */}
              <Image
                src={`/linhas/${line.id}.webp`}
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
              <span className="line-tile-copy">
                <span className="line-tile-name">{line.name}</span>
                <span className="line-tile-count">
                  {line.productCount.toLocaleString("pt-BR")} itens
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="linhas"
        onClick={() => setOpen(!open)}
        className="mt-3 min-h-12 w-full border border-ice/25 text-base font-semibold text-ice transition-colors hover:border-signal focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none sm:hidden"
      >
        {open ? "Mostrar menos linhas" : `Mostrar as ${LINES.length} linhas`}
      </button>
    </>
  );
}
