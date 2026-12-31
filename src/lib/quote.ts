import { stores, storeWhatsapp, type StoreType } from "@/lib/stores";

export const QUOTE_STORAGE_KEY = "riberfuso-quote-v2";
export const QUOTE_MESSAGE_MAX = 1800;

export type QuoteStorePreference = StoreType;

export type QuoteItem = { code: string; name: string; quantity: number };
export const QUOTE_ITEMS_MAX = 60;
const QUANTITY_MAX = 99999;

export const cleanQuantity = (value: unknown) =>
  Math.min(QUANTITY_MAX, Math.max(1, Math.trunc(Number(value)) || 1));

/** O que está salvo no navegador pode ser antigo ou estar alterado. */
export function readQuoteItems(value: unknown): QuoteItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => typeof item?.code === "string" && typeof item?.name === "string")
    .slice(0, QUOTE_ITEMS_MAX)
    .map((item) => ({ code: item.code, name: item.name, quantity: cleanQuantity(item.quantity) }));
}

export type StoredQuoteDraft = {
  items?: QuoteItem[];
  message: string;
  storeId: QuoteStorePreference;
};

export const quoteStoreOptions: {
  id: QuoteStorePreference;
  label: string;
}[] = stores.map((store) => ({
  id: store.id,
  label: `${store.typeLabel} ${store.name}`,
}));

export function isQuoteStoreId(value: string): value is QuoteStorePreference {
  return stores.some((store) => store.id === value);
}

export function buildQuoteWhatsAppUrl(
  message: string,
  storeId: QuoteStorePreference,
  items: QuoteItem[] = [],
) {
  const store = stores.find((item) => item.id === storeId) ?? stores[0];
  const channel = storeWhatsapp(store);
  const baseUrl = channel?.href ?? "https://wa.me/5535998972282";
  const body = message.trim();
  const lines = [
    "Olá, gostaria de solicitar um orçamento.",
    "",
    `Loja de preferência: ${store.typeLabel} ${store.name}`,
    "",
    "O que preciso:",
    ...items.map((item) => `${item.quantity} x ${item.name} (cód. ${item.code})`),
    ...(items.length > 0 && body ? ["", "Também preciso de:"] : []),
    ...(body ? [body] : []),
  ];

  return `${baseUrl}?text=${encodeURIComponent(lines.join("\n"))}`;
}
