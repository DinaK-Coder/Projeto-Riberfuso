"use client";

import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "@/lib/prefers-motion";

function subscribe(onChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** Começa igual ao servidor e só depois lê a preferência, para o React não acusar HTML diferente. */
export function useReducedMotionPreference(): boolean {
  return useSyncExternalStore(subscribe, prefersReducedMotion, () => false);
}
