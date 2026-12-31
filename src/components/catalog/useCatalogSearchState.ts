"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { groupsOf } from "@/lib/catalog-groups";
import { parseCatalogUrl, replaceCatalogUrl, type ParsedCatalogUrl } from "@/lib/catalog-url";

const EMPTY: ParsedCatalogUrl = { q: "", mode: "description", categoria: "", grupo: "" };
// No servidor não há endereço para ler; o React avisa se useLayoutEffect rodar lá.
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Catalog search fields stay in React state while typing.
 * The page is static, so the search in the address is read in the browser,
 * before the first paint. The address bar is then updated in place, without
 * a Next.js navigation that would remount the field.
 */
export function useCatalogSearchState(initialSearch: ParsedCatalogUrl = EMPTY) {
  const [mode, setMode] = useState(initialSearch.mode);
  const [query, setQuery] = useState(initialSearch.q);
  const [categoryId, setCategoryId] = useState(initialSearch.categoria);
  const [groupId, setGroupId] = useState(initialSearch.grupo);
  const [ready, setReady] = useState(false);

  useBrowserLayoutEffect(() => {
    const search = new URLSearchParams(window.location.search);
    if (["q", "mode", "categoria"].some((name) => search.has(name))) {
      const parsed = parseCatalogUrl(search);
      setMode(parsed.mode);
      setQuery(parsed.q);
      setCategoryId(parsed.categoria);
      // Endereço com subgrupo que não existe mostra a linha inteira.
      setGroupId(groupsOf(parsed.categoria).some(({ id }) => id === parsed.grupo) ? parsed.grupo : "");
    }
    setReady(true);
  }, []);

  // A lista inicial fica escondida até a busca do endereço valer (ver catalogo/page.tsx).
  useBrowserLayoutEffect(() => {
    if (ready) document.documentElement.removeAttribute("data-busca");
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    const timeout = window.setTimeout(() => {
      replaceCatalogUrl({ q: query, mode, categoria: categoryId, grupo: groupId });
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [ready, query, mode, categoryId, groupId]);

  return { mode, setMode, query, setQuery, categoryId, setCategoryId, groupId, setGroupId };
}
