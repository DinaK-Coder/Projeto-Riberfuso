"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { groupsOf } from "@/lib/catalog-groups";
import { buildCatalogUrl } from "@/lib/catalog-url";
import type { Category } from "@/lib/categories";

/** Os subgrupos de uma linha; cada um abre o catálogo já filtrado. */
export function LineOptions({ line }: { line: Category }) {
  return (
    <>
      <Link
        href={buildCatalogUrl({ categoria: line.id })}
        prefetch={false}
        className="line-options-all"
      >
        <span className="line-option-name">
          Ver todos os {line.productCount.toLocaleString("pt-BR")} itens
        </span>
      </Link>
      <ul className="line-options-list">
        {groupsOf(line.id).map((group) => (
          <li key={group.id}>
            <Link
              href={buildCatalogUrl({ categoria: line.id, grupo: group.id })}
              prefetch={false}
              className="line-option"
            >
              <span className="line-option-name">{group.label}</span>
              <span className="line-option-count">{group.count.toLocaleString("pt-BR")}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

/** No toque não há mouse para passar por cima: as opções sobem numa folha. */
export function LineSheet({ line, onClose }: { line: Category; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="linha-aberta"
      className="line-sheet"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="line-sheet-body">
        <div className="flex items-center justify-between gap-3">
          <h3 id="linha-aberta" className="text-xl font-bold text-ice">
            {line.name}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="-mr-3 min-h-11 px-3 text-base font-semibold text-ice focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none"
          >
            Fechar
          </button>
        </div>
        <LineOptions line={line} />
      </div>
    </dialog>
  );
}
