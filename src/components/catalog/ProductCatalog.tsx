"use client";

import { memo, startTransition, useEffect, useMemo, useRef, useState } from "react";
import { CatalogSuggestionCascade } from "./CatalogSuggestionCascade";
import type { ParsedCatalogUrl } from "@/lib/catalog-url";
import { useCatalogSearchState } from "./useCatalogSearchState";
import {
  PAGE_SIZE,
  categoryLabel,
  loadCatalog,
  searchCatalog,
  suggestSearches,
  warmUpSearch,
  whatsappNotFoundUrl,
  type CatalogProduct,
  type CatalogSearchMode,
} from "@/lib/catalog";
import type { CatalogData } from "@/lib/catalog-data";
import { groupsOf } from "@/lib/catalog-groups";
import { prefersReducedMotion } from "@/lib/prefers-motion";
import {
  CLEAR_NAMES,
  NO_FACETS,
  displayName,
  facetOptions,
  filterByFacets,
  type DetailsByCode,
} from "@/lib/catalog-details";
import { AddToQuoteButton } from "@/components/quote/AddToQuoteButton";
import { CatalogDownloadButton } from "./CatalogDownloadButton";
import { CatalogGroups } from "./CatalogGroups";
import { CatalogFilters } from "./CatalogFilters";
import { CatalogWhatsAppConsult } from "./CatalogWhatsAppConsult";

function CodeHighlight({ code, query }: { code: string; query: string }) {
  const digits = query.replace(/\D/g, "");
  if (!digits) {
    return <>{code}</>;
  }

  const idx = code.indexOf(digits);
  if (idx === -1) {
    return <>{code}</>;
  }

  return (
    <>
      {code.slice(0, idx)}
      <mark className="bg-signal/25 text-signal">{code.slice(idx, idx + digits.length)}</mark>
      {code.slice(idx + digits.length)}
    </>
  );
}

function CatalogDownloadSection() {
  return (
    <aside
      className="mt-14 border border-ice/10 bg-steel/25 p-6 sm:p-8"
      aria-labelledby="catalog-download-heading"
    >
      <p className="font-body text-kicker text-signal uppercase">Catálogo completo</p>
      <h2
        id="catalog-download-heading"
        className="font-display text-display-md mt-2 text-ice uppercase"
      >
        Prefere consultar o catálogo completo?
      </h2>
      <p className="mt-3 max-w-2xl text-body-md text-mute">
        Baixe o catálogo em PDF da Riberfuso e consulte a lista completa de produtos
        com calma, no formato tradicional.
      </p>
      <div className="mt-6">
        <CatalogDownloadButton />
      </div>
    </aside>
  );
}

const TABS: { id: CatalogSearchMode; label: string }[] = [
  { id: "description", label: "Por descrição" },
  { id: "code", label: "Por código" },
];

function CatalogPagination({
  currentPage,
  pageCount,
  onPageChange,
  className = "",
}: {
  currentPage: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  className?: string;
}) {
  return (
    <nav
      aria-label="Paginação do catálogo"
      className={`flex flex-wrap items-center justify-between gap-3 ${className}`}
    >
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        className="inline-flex min-h-11 items-center border border-ice/20 px-4 font-body text-[0.8125rem] font-semibold tracking-[0.08em] text-ice uppercase transition-colors hover:border-ice/45 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none"
      >
        Anterior
      </button>
      <p className="text-[0.875rem] text-mute" aria-live="polite">
        Página {currentPage} de {pageCount}
      </p>
      <button
        type="button"
        disabled={currentPage >= pageCount}
        onClick={() => onPageChange(Math.min(pageCount, currentPage + 1))}
        className="inline-flex min-h-11 items-center border border-ice/20 px-4 font-body text-[0.8125rem] font-semibold tracking-[0.08em] text-ice uppercase transition-colors hover:border-ice/45 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none"
      >
        Próxima
      </button>
    </nav>
  );
}

/** Separada e memorizada: digitar na busca não redesenha as 40 linhas a cada tecla. */
const ProductList = memo(function ProductList({
  items,
  details,
  highlight,
}: {
  items: CatalogProduct[];
  details: DetailsByCode;
  highlight: string;
}) {
  return (
    <ul>
      {items.map((product) => (
        <li
          key={product.c}
          className="grid gap-2 border-b border-ice/8 px-4 py-4 last:border-b-0 sm:grid-cols-[7.5rem_minmax(0,1fr)_auto] sm:items-center sm:gap-4"
        >
          <p className="font-body text-[0.8125rem] tracking-[0.04em] text-signal">
            {highlight ? (
              <CodeHighlight code={product.c} query={highlight} />
            ) : (
              product.c
            )}
          </p>
          <div className="min-w-0 break-words">
            <p className="text-body-md text-ice">{displayName(product, details)}</p>
            {CLEAR_NAMES && details[product.c] ? (
              <p className="mt-0.5 text-[0.8125rem] text-mute">No cadastro: {product.n}</p>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <AddToQuoteButton code={product.c} name={displayName(product, details)} />
            <CatalogWhatsAppConsult product={product} />
          </div>
        </li>
      ))}
    </ul>
  );
});

/** Pausa na digitação antes de buscar: em celular lento, buscar a cada letra trava o teclado. */
const TYPING_PAUSE_MS = 160;
const NO_PRODUCTS: CatalogProduct[] = [];
const NO_DETAILS: DetailsByCode = {};

export function ProductCatalog({
  whatsappUrl,
  initialSearch,
  initialCatalog,
  initialTotal = 0,
}: {
  whatsappUrl: string;
  initialSearch?: ParsedCatalogUrl;
  /** Primeira página, que já vem pronta no HTML */
  initialCatalog?: CatalogData;
  initialTotal?: number;
}) {
  const { mode, setMode, query, setQuery, categoryId, setCategoryId, groupId, setGroupId } =
    useCatalogSearchState(initialSearch);

  const [products, setProducts] = useState(NO_PRODUCTS);
  const [details, setDetails] = useState(initialCatalog?.details ?? NO_DETAILS);
  const [total, setTotal] = useState(initialTotal);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [page, setPage] = useState(1);
  const [facets, setFacets] = useState(NO_FACETS);
  const [settledQuery, setSettledQuery] = useState(query);
  const catalogTopRef = useRef<HTMLDivElement>(null);
  const scrollAfterPageChange = useRef(false);

  const urlQuery = query.trim();
  const activeQuery = mode === "code" ? urlQuery : settledQuery.trim();
  const isSearching = mode === "description" && urlQuery !== settledQuery.trim();
  const hasQuery = activeQuery.length > 0;
  const hasCategory = categoryId.length > 0;
  const categoryName = hasCategory ? categoryLabel(categoryId) : "";
  const groups = groupsOf(categoryId);
  const groupName = groups.find(({ id }) => id === groupId)?.label ?? "";

  useEffect(() => {
    let cancelled = false;
    let stopWarmUp = () => {};

    loadCatalog()
      .then((catalog) => {
        if (cancelled) return;
        setProducts(catalog.products);
        setDetails(catalog.details);
        setTotal(catalog.products.length);
        setStatus("ready");
        stopWarmUp = warmUpSearch(catalog.products);
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
      stopWarmUp();
    };
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(
      () => startTransition(() => setSettledQuery(query)),
      status === "ready" ? TYPING_PAUSE_MS : 0,
    );
    return () => window.clearTimeout(timeout);
  }, [query, status]);

  useEffect(() => {
    setPage(1);
  }, [activeQuery, mode, categoryId, groupId, facets]);

  useEffect(() => {
    if (!scrollAfterPageChange.current) return;
    scrollAfterPageChange.current = false;

    catalogTopRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }, [page]);

  const inLine = useMemo(
    () => searchCatalog(products, activeQuery, mode, { categoryId: categoryId || undefined }),
    [products, activeQuery, mode, categoryId],
  );
  const found = useMemo(
    () => (categoryId && groupId ? inLine.filter((product) => product.s === groupId) : inLine),
    [inLine, categoryId, groupId],
  );

  const results = useMemo(() => filterByFacets(found, details, facets), [found, details, facets]);
  const options = useMemo(() => facetOptions(found, details, facets), [found, details, facets]);
  const hasFacets = Object.values(facets).some(Boolean);

  const help = useMemo(
    () =>
      status === "ready" && mode === "description" && activeQuery && found.length === 0
        ? suggestSearches(products, activeQuery)
        : null,
    [status, mode, activeQuery, found.length, products],
  );

  // Enquanto o arquivo completo não chega, vale a primeira página que veio no HTML.
  const ready = status === "ready";
  const showsInitial =
    !ready && !!initialCatalog && mode === "description" && !query.trim() && !hasQuery && !hasCategory;
  const showsList = ready || showsInitial;
  const resultCount = ready ? results.length : showsInitial ? initialTotal : 0;
  const pageCount = Math.max(1, Math.ceil(resultCount / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const listed = ready ? results : showsInitial ? initialCatalog.products : NO_PRODUCTS;
  const pageItems = useMemo(
    () => listed.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [listed, currentPage],
  );

  const switchMode = (next: CatalogSearchMode) => {
    if (next === mode) return;
    setMode(next);
    setQuery("");
    setCategoryId("");
    setGroupId("");
    setFacets(NO_FACETS);
  };

  const clearCategory = () => {
    setCategoryId("");
    setGroupId("");
  };

  const applyGroup = (id: string) => {
    setGroupId(id);
    setFacets(NO_FACETS);
  };

  const applyCategory = (id: string) => {
    setMode("description");
    setQuery("");
    setCategoryId(id);
    setGroupId("");
    setFacets(NO_FACETS);
  };

  const applyShortcut = (description: string) => {
    setMode("description");
    setCategoryId("");
    setGroupId("");
    setFacets(NO_FACETS);
    setQuery(description);
  };

  const goToPage = (next: number) => {
    scrollAfterPageChange.current = true;
    setPage(next);
  };

  return (
    <div className="mx-auto max-w-[90rem]" data-catalog-board>
      <div
        ref={catalogTopRef}
        className="scroll-mt-[calc(var(--site-header-height)+0.75rem)] lg:flex lg:items-start lg:gap-3"
      >
      <div
        role="tablist"
        aria-label="Modo de busca do catálogo"
        className="flex gap-0 lg:w-[21rem] lg:shrink-0"
      >
        {TABS.map((tab, index) => {
          const selected = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`catalog-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls="catalog-search-panel"
              onClick={() => switchMode(tab.id)}
              className={`min-h-12 flex-1 border px-4 py-3 lg:min-h-[3.625rem] font-body text-[0.8125rem] font-semibold tracking-[0.08em] uppercase transition-colors focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none sm:text-sm ${
                index > 0 ? "-ml-px" : ""
              } ${
                selected
                  ? "z-10 border-signal bg-signal text-white"
                  : "border-ice/15 bg-steel/30 text-ice hover:border-ice/35"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        id="catalog-search-panel"
        role="tabpanel"
        aria-labelledby={`catalog-tab-${mode}`}
        className="mt-4 lg:mt-0 lg:flex-1"
      >
        {mode === "description" ? (
          <label className="block">
            <span className="sr-only">Buscar por descrição</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="O que você está procurando?"
              className="w-full border border-ice/15 bg-void px-4 py-3.5 text-body-md text-ice outline-none transition-colors placeholder:text-mute/55 focus:border-signal"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              autoFocus
              aria-describedby="catalog-desc-hint"
            />
            <span id="catalog-desc-hint" className="mt-2 block text-[0.875rem] text-mute">
              Ex.: parafuso M8, sextavado 10x30, cabo de aço, broca 13 mm
            </span>
          </label>
        ) : (
          <label className="block">
            <span className="sr-only">Buscar por código</span>
            <input
              type="search"
              inputMode="numeric"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Digite o código do produto"
              className="w-full border border-ice/15 bg-void px-4 py-3.5 text-body-md text-ice outline-none transition-colors placeholder:text-mute/55 focus:border-signal"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              aria-describedby="catalog-code-hint"
            />
            <span id="catalog-code-hint" className="mt-2 block text-[0.875rem] text-mute">
              Ex.: 12345 · aceita código completo ou parcial
            </span>
          </label>
        )}
      </div>
      </div>

      {hasCategory && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-[0.875rem] text-mute">Linha:</span>
          <button
            type="button"
            onClick={clearCategory}
            className="inline-flex min-h-11 items-center gap-2 border border-signal/40 bg-signal/10 px-3 font-body text-[0.8125rem] font-medium text-ice transition-colors hover:border-signal hover:text-signal focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none"
          >
            {categoryName}
            <span aria-hidden className="text-mute">
              ×
            </span>
            <span className="sr-only">Remover filtro de linha</span>
          </button>
          {groupName ? (
            <button
              type="button"
              onClick={() => applyGroup("")}
              className="inline-flex min-h-11 items-center gap-2 border border-signal/40 bg-signal/10 px-3 font-body text-[0.8125rem] text-ice transition-colors hover:border-signal focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none md:hidden"
            >
              {groupName}
              <span aria-hidden className="text-mute">
                ×
              </span>
              <span className="sr-only">Voltar aos tipos de {categoryName}</span>
            </button>
          ) : null}
        </div>
      )}

      {groups.length > 0 && (
        <CatalogGroups
          line={categoryName}
          groups={groups}
          found={hasQuery && status === "ready" ? inLine : null}
          selected={groupId}
          onSelect={applyGroup}
        />
      )}

      {mode === "description" && (
        <div className="mt-3 grid gap-3 lg:flex lg:items-start">
          <CatalogSuggestionCascade
            onSelect={applyShortcut}
            onSelectCategory={applyCategory}
          />
          <CatalogFilters options={options} selected={facets} onChange={setFacets} />
        </div>
      )}

      <div data-catalog-results>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.875rem] text-mute">
          {status === "loading" && (!showsInitial || page > 1) && <p role="status">Carregando catálogo…</p>}
          {status === "error" && (
            <p className="text-signal" role="alert">
              Não foi possível carregar o catálogo.
            </p>
          )}
          {showsList && (
            <>
              <p role="status" aria-live="polite">
                {isSearching
                  ? "Buscando…"
                  : `${resultCount.toLocaleString("pt-BR")} ${
                      resultCount === 1 ? "resultado" : "resultados"
                    }${hasQuery || hasCategory || hasFacets ? " encontrados" : ""}${
                      hasCategory ? ` em ${groupName || categoryName}` : ""
                    } · ${total.toLocaleString("pt-BR")} itens no cadastro`}
              </p>
              {!isSearching && <p>Preços e estoque sob consulta no WhatsApp.</p>}
            </>
          )}
        </div>

        {showsList && resultCount > PAGE_SIZE && (
          <CatalogPagination
            currentPage={currentPage}
            pageCount={pageCount}
            onPageChange={goToPage}
            className="mt-4 lg:hidden"
          />
        )}

        <div
          data-catalog-table
          className={`mt-4 overflow-hidden border border-ice/10 ${
            status === "loading" && pageItems.length === 0 ? "min-h-screen" : ""
          }`}
          aria-busy={isSearching || (status === "loading" && !showsInitial)}
        >
          <div className="hidden grid-cols-[7.5rem_minmax(0,1fr)_auto] gap-4 border-b border-ice/10 bg-steel/40 px-4 py-3 text-kicker text-mute uppercase sm:grid">
            <span>Código</span>
            <span>Descrição</span>
            <span>Consulta</span>
          </div>

          {status === "ready" && mode === "code" && !hasQuery && !hasCategory && (
            <p className="px-4 py-10 text-body-md text-mute">
              Digite o código do produto para localizar o item no cadastro.
            </p>
          )}

          {status === "ready" && hasQuery && found.length === 0 && (
            <div className="px-4 py-10">
              <p className="font-display text-display-md text-ice uppercase">
                Nenhum produto encontrado
              </p>
              <p className="mt-3 text-body-md text-mute">
                Não encontramos produtos correspondentes a &ldquo;{activeQuery}&rdquo;.
              </p>
              {help && help.corrections.length > 0 ? (
                <p className="mt-3 text-body-md text-ice">
                  Você quis dizer{" "}
                  {help.corrections.map((correction, index) => (
                    <span key={correction}>
                      {index > 0 ? " ou " : null}
                      <button
                        type="button"
                        onClick={() => applyShortcut(correction)}
                        className="min-h-11 font-semibold text-signal underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none"
                      >
                        {correction}
                      </button>
                    </span>
                  ))}
                  ?
                </p>
              ) : null}
              {help ? (
                <div className="mt-5">
                  <p className="text-[0.875rem] text-mute">Veja também no catálogo:</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {help.related.map((description) => (
                      <li key={description}>
                        <button
                          type="button"
                          onClick={() => applyShortcut(description)}
                          className="min-h-11 border border-ice/20 px-3 text-left font-body text-[0.8125rem] text-ice transition-colors hover:border-signal hover:text-signal focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none"
                        >
                          {description}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <ul className="mt-4 list-disc space-y-1 pl-5 text-[0.875rem] text-mute">
                <li>Verifique a escrita ou tente menos palavras</li>
                <li>Use as sugestões do catálogo</li>
                <li>
                  {mode === "description"
                    ? "Ou mude para Buscar por código"
                    : "Ou mude para Buscar por descrição"}
                </li>
              </ul>
              <a
                href={whatsappNotFoundUrl(whatsappUrl, activeQuery)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex min-h-11 items-center bg-signal px-4 font-body text-[0.8125rem] font-semibold tracking-[0.08em] text-white uppercase transition-colors hover:bg-[#c4242c] focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none"
              >
                Falar com um vendedor
              </a>
            </div>
          )}

          {status === "ready" && found.length > 0 && results.length === 0 && (
            <p className="px-4 py-10 text-body-md text-mute">
              Nenhum item com esses filtros. Limpe os filtros para ver{" "}
              {found.length.toLocaleString("pt-BR")} {found.length === 1 ? "resultado" : "resultados"}.
            </p>
          )}

          {pageItems.length > 0 && (
            <ProductList
              items={pageItems}
              details={details}
              highlight={mode === "code" ? activeQuery : ""}
            />
          )}
        </div>

        {showsList && resultCount > PAGE_SIZE && (
          <CatalogPagination
            currentPage={currentPage}
            pageCount={pageCount}
            onPageChange={goToPage}
            className="mt-6"
          />
        )}
      </div>

      <CatalogDownloadSection />
    </div>
  );
}
