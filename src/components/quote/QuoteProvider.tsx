"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  QUOTE_MESSAGE_MAX,
  QUOTE_STORAGE_KEY,
  QUOTE_ITEMS_MAX,
  cleanQuantity,
  isQuoteStoreId,
  readQuoteItems,
  type QuoteItem,
  type QuoteStorePreference,
  type StoredQuoteDraft,
} from "@/lib/quote";

type QuoteContextValue = {
  items: QuoteItem[];
  addItem: (item: { code: string; name: string }) => void;
  setQuantity: (code: string, quantity: number) => void;
  removeItem: (code: string) => void;
  message: string;
  setMessage: (value: string) => void;
  storeId: QuoteStorePreference;
  setStoreId: (id: QuoteStorePreference) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  openWithMessage: (value: string) => void;
  clear: () => void;
};

const QuoteContext = createContext<QuoteContextValue | null>(null);

function readStoredDraft(): StoredQuoteDraft {
  if (typeof window === "undefined") {
    return { message: "", storeId: "matriz" };
  }
  try {
    const raw = window.localStorage.getItem(QUOTE_STORAGE_KEY);
    if (!raw) return { message: "", storeId: "matriz" };
    const parsed = JSON.parse(raw) as Partial<StoredQuoteDraft>;
    const message =
      typeof parsed.message === "string"
        ? parsed.message.slice(0, QUOTE_MESSAGE_MAX)
        : "";
    const storeId =
      typeof parsed.storeId === "string" && isQuoteStoreId(parsed.storeId)
        ? parsed.storeId
        : "matriz";
    return { message, storeId, items: readQuoteItems(parsed.items) };
  } catch {
    return { message: "", storeId: "matriz" };
  }
}

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [message, setMessageState] = useState("");
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [storeId, setStoreId] = useState<QuoteStorePreference>("matriz");
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const draft = readStoredDraft();
    setMessageState(draft.message);
    setStoreId(draft.storeId);
    setItems(draft.items ?? []);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const draft: StoredQuoteDraft = { message, storeId, items };
    try {
      window.localStorage.setItem(QUOTE_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Navegador sem espaço ou em modo privado: o pedido vale só nesta visita.
    }
  }, [hydrated, items, message, storeId]);

  const addItem = useCallback((item: { code: string; name: string }) => {
    setItems((list) =>
      list.length >= QUOTE_ITEMS_MAX || list.some(({ code }) => code === item.code)
        ? list
        : [...list, { ...item, quantity: 1 }],
    );
  }, []);

  const setQuantity = useCallback((code: string, quantity: number) => {
    setItems((list) =>
      list.map((item) => (item.code === code ? { ...item, quantity: cleanQuantity(quantity) } : item)),
    );
  }, []);

  const removeItem = useCallback((code: string) => {
    setItems((list) => list.filter((item) => item.code !== code));
  }, []);

  const setMessage = useCallback((value: string) => {
    setMessageState(value.slice(0, QUOTE_MESSAGE_MAX));
  }, []);

  const openWithMessage = useCallback((value: string) => {
    setMessageState(value.slice(0, QUOTE_MESSAGE_MAX));
    setOpen(true);
  }, []);

  const clear = useCallback(() => {
    setMessageState("");
    setItems([]);
  }, []);

  const value = useMemo<QuoteContextValue>(
    () => ({
      items,
      addItem,
      setQuantity,
      removeItem,
      message,
      setMessage,
      storeId,
      setStoreId,
      open,
      setOpen,
      openWithMessage,
      clear,
    }),
    [addItem, clear, items, message, open, openWithMessage, removeItem, setMessage, setQuantity, storeId],
  );

  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
}

export function useQuote() {
  const context = useContext(QuoteContext);
  if (!context) {
    throw new Error("useQuote deve ser usado dentro de QuoteProvider");
  }
  return context;
}
