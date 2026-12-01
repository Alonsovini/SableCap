"use client";

import { useReducedMotion } from "motion/react";

type Item = { src?: string; alt: string };

/**
 * Faixa de logos em loop contínuo. Padrão "Logo Loop" (reactbits.dev), implementação própria em CSS:
 * o conjunto é duplicado e desliza -50%. Pausa no hover e para com "reduzir movimento".
 */
export function Marquee({ items, speed = 40 }: { items: Item[]; speed?: number }) {
  const reduce = useReducedMotion();
  const set = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-14 pr-14 sm:gap-24 sm:pr-24">
      {items.map((it) => (
        <li key={it.alt} className="flex h-8 shrink-0 items-center sm:h-11">
          {it.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={it.src} alt={hidden ? "" : it.alt} className="h-full w-auto max-w-none opacity-80" />
          ) : (
            <span className="font-display text-3xl whitespace-nowrap opacity-80 sm:text-4xl">{it.alt}</span>
          )}
        </li>
      ))}
    </ul>
  );
  return (
    <div
      className="group overflow-hidden border-y border-line py-10"
      style={{ maskImage: "linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)" }}
      role="group"
      aria-label="Marcas com quem trabalhamos"
    >
      <div
        className={`flex w-max ${reduce ? "flex-wrap" : "animate-[marquee_var(--d)_linear_infinite] group-hover:[animation-play-state:paused]"}`}
        style={{ ["--d" as string]: `${speed}s` }}
      >
        {set(false)}
        {!reduce && set(true)}
      </div>
      <style>{`@keyframes marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}`}</style>
    </div>
  );
}
