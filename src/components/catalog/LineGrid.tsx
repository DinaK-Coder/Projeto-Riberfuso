"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { groupsOf } from "@/lib/catalog-groups";
import { buildCatalogUrl } from "@/lib/catalog-url";
import { categories, type Category } from "@/lib/categories";
import { LineOptions, LineSheet } from "./LineOptions";

/** Da linha com mais itens para a com menos; Diversos fica por último. */
const LINES = [...categories].sort((a, b) => {
  if (a.id === "outros") return 1;
  if (b.id === "outros") return -1;
  return b.productCount - a.productCount;
});

/** Espera curta: atravessar a grade com o mouse não abre um menu em cada foto. */
const OPEN_MS = 130;
const CLOSE_MS = 180;
const SETTLE_MS = 200;

/** Abaixo disso não cabe um menu ao lado das fotos; o clique abre a folha, como no toque. */
const MENU_MIN_WIDTH = 1024;
/** Altura do cabeçalho fixo mais uma folga */
const TOP_SPACE = 112;

type Menu = { id: string; up: boolean; end: boolean; room: number };

export function LineGrid() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<Menu | null>(null);
  const [sheet, setSheet] = useState<Category | null>(null);
  const timer = useRef(0);
  const pointer = useRef("mouse");

  const scrolledAt = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      scrolledAt.current = performance.now();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!menu) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenu(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  const enter = (event: PointerEvent<HTMLLIElement>, line: Category) => {
    window.clearTimeout(timer.current);
    if (
      event.pointerType !== "mouse" ||
      window.innerWidth < MENU_MIN_WIDTH ||
      groupsOf(line.id).length === 0
    ) {
      setMenu(null);
      return;
    }
    const tile = event.currentTarget;
    const show = () => {
      // Com a página rolando, a foto só passou por baixo do mouse: espera parar.
      if (performance.now() - scrolledAt.current < SETTLE_MS) {
        timer.current = window.setTimeout(show, OPEN_MS);
        return;
      }
      const box = tile.getBoundingClientRect();
      const above = box.top - TOP_SPACE;
      const below = window.innerHeight - box.bottom - 12;
      setMenu((current) =>
        current?.id === line.id
          ? current
          : {
              id: line.id,
              // Abre para o lado em que há mais espaço na tela.
              up: above > below,
              room: Math.max(above, below, 200),
              end: box.left + box.width / 2 > window.innerWidth / 2,
            },
      );
    };
    timer.current = window.setTimeout(show, OPEN_MS);
  };

  const leave = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMenu(null), CLOSE_MS);
  };

  // Clique do mouse e do teclado segue o link; toque mostra as opções antes.
  const press = (event: MouseEvent, line: Category) => {
    const hasMenu = pointer.current === "mouse" && window.innerWidth >= MENU_MIN_WIDTH;
    if (event.detail === 0 || hasMenu || groupsOf(line.id).length === 0) return;
    event.preventDefault();
    setSheet(line);
  };

  return (
    <>
      <ul id="linhas" className="line-grid" data-open={open}>
        {LINES.map((line, index) => (
          <li
            key={line.id}
            className={`line-cell ${index === 0 ? "line-tile-main" : ""}`}
            data-menu={menu?.id === line.id || undefined}
            onPointerEnter={(event) => enter(event, line)}
            onPointerLeave={leave}
          >
            <Link
              href={buildCatalogUrl({ categoria: line.id })}
              className="line-tile"
              onPointerDown={(event) => {
                pointer.current = event.pointerType;
              }}
              onClick={(event) => press(event, line)}
            >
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
            {menu?.id === line.id ? (
              <div
                className="line-menu"
                style={index === 0 ? undefined : { maxHeight: menu.room }}
                data-up={menu.up || undefined}
                data-end={menu.end || undefined}
                data-wide={groupsOf(line.id).length > 7 || undefined}
              >
                <LineOptions line={line} />
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="linhas"
        onClick={() => setOpen(!open)}
        className="mt-3 min-h-12 rounded-md w-full border border-ice/25 text-base font-semibold text-ice transition-colors hover:border-signal focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none sm:hidden"
      >
        {open ? "Mostrar menos linhas" : `Mostrar as ${LINES.length} linhas`}
      </button>
      {sheet ? <LineSheet line={sheet} onClose={() => setSheet(null)} /> : null}
    </>
  );
}
