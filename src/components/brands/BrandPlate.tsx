"use client";

import { useRef } from "react";
import type { Brand } from "@/lib/brands";
import { brandAlt } from "@/lib/brands";
import { BrandLogo } from "./BrandLogo";

type BrandPlateProps = {
  brand: Brand;
  active: boolean;
  selected: boolean;
  dimmed: boolean;
  reducedMotion: boolean;
  compact?: boolean;
  inert?: boolean;
  onHover: (id: string) => void;
  onLeave: (id: string) => void;
  onToggle: (id: string) => void;
};

export function BrandPlate({
  brand,
  active,
  selected,
  dimmed,
  reducedMotion,
  compact = false,
  inert = false,
  onHover,
  onLeave,
  onToggle,
}: BrandPlateProps) {
  const mediaRef = useRef<HTMLSpanElement>(null);
  const sheenRef = useRef<HTMLSpanElement>(null);
  const pointerFocusRef = useRef(false);

  const playPulse = () => {
    if (reducedMotion) return;
    mediaRef.current?.animate(
      [
        { transform: "scale(1)", easing: "ease-in" },
        { transform: "scale(0.95)", offset: 0.21, easing: "ease-out" },
        { transform: "scale(1.04)", offset: 0.57, easing: "ease-out" },
        { transform: "scale(1)" },
      ],
      { duration: 560 },
    );
    sheenRef.current?.animate(
      [
        { transform: "translateX(-120%)", opacity: 0.5 },
        { transform: "translateX(120%)", opacity: 0.5 },
      ],
      { duration: 500, easing: "ease-in-out" },
    );
  };

  return (
    // Spec: keep a selected state on the brand control (with aria-pressed).
    // eslint-disable-next-line jsx-a11y/role-supports-aria-props
    <button
      type="button"
      data-brand-plate
      data-brand-id={brand.id}
      tabIndex={inert ? -1 : 0}
      aria-hidden={inert || undefined}
      data-on={active ? "true" : undefined}
      aria-label={brandAlt(brand)}
      aria-pressed={selected}
      aria-describedby={active && !inert ? "brand-info-panel" : undefined}
      onPointerDown={() => {
        pointerFocusRef.current = true;
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === "touch") return;
        onHover(brand.id);
      }}
      onFocus={() => {
        if (pointerFocusRef.current) {
          pointerFocusRef.current = false;
          return;
        }
        onHover(brand.id);
      }}
      onBlur={() => onLeave(brand.id)}
      onClick={() => {
        onToggle(brand.id);
        playPulse();
      }}
      className={`relative flex cursor-pointer items-center justify-center overflow-hidden border border-black/15 bg-[#e7eaf1] text-[#1A1C20] transition-[opacity,border-color,box-shadow] duration-300 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-steel focus-visible:outline-none ${
        compact ? "h-[6.5rem] w-full shrink-0" : "aspect-[5/3] w-full min-w-0"
      } ${active ? "z-10 border-signal/80 shadow-[0_0_0_1px_var(--signal)]" : "z-0"} ${dimmed ? "opacity-[0.42]" : "opacity-100"}`}
      style={{
        colorScheme: "light",
      }}
    >
      <span className="relative flex h-full w-full items-center justify-center overflow-hidden">
        <span ref={mediaRef} className="relative z-[1] flex h-full w-full items-center justify-center">
          <BrandLogo brand={brand} />
        </span>
        <span
          ref={sheenRef}
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 z-[2] w-1/3 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent"
        />
      </span>
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-[3px] origin-left bg-signal transition-transform duration-300 ${
          active || selected ? "scale-x-100" : "scale-x-0"
        }`}
      />
    </button>
  );
}
