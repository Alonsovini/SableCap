"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { CatalogMedia } from "@sablecab/db/catalog";
import { cssAspect, mediaUrl } from "@/lib/media";

/**
 * Galeria em colunas: cada foto mantém o próprio formato (2:3, 3:2...). Toque abre o visualizador em tela cheia
 * com arrastar para os lados (celular) e setas do teclado (desktop).
 */
export function Gallery({ photos, title }: { photos: CatalogMedia[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const go = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length)), [photos.length]);

  useEffect(() => {
    if (open === null) return;
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      document.documentElement.style.overflow = "";
      lenis?.start();
    };
  }, [open, go]);

  return (
    <>
      <ul className="columns-2 gap-3 sm:gap-4 lg:columns-3">
        {photos.map((ph, i) => (
          <li key={ph.storageKey} className="mb-3 break-inside-avoid sm:mb-4">
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="group block w-full overflow-hidden bg-umber"
              style={{ aspectRatio: cssAspect(ph.aspect) }}
              aria-label={`Abrir foto ${i + 1} de ${photos.length}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mediaUrl(ph.storageKey)}
                alt={`${title}, foto ${i + 1}`}
                loading="lazy"
                width={ph.width ?? undefined}
                height={ph.height ?? undefined}
                className="h-full w-full object-cover grayscale-[.25] transition duration-700 ease-out-soft group-hover:scale-[1.03] group-hover:grayscale-0"
              />
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {open !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${title}, foto ${open + 1} de ${photos.length}`}
            className="fixed inset-0 z-[55] flex flex-col bg-black/95"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="wrap flex h-16 shrink-0 items-center justify-between" style={{ marginTop: "env(safe-area-inset-top, 0px)" }}>
              <span className="label tabular-nums">
                {String(open + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
              </span>
              <button type="button" className="pill pill-solid" onClick={() => setOpen(null)} autoFocus>
                Fechar
              </button>
            </div>
            <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 pb-6">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.img
                  key={open}
                  src={mediaUrl(photos[open].storageKey)}
                  alt={`${title}, foto ${open + 1}`}
                  className="max-h-full max-w-full object-contain select-none"
                  style={{ aspectRatio: cssAspect(photos[open].aspect) }}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.4}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -60) go(1);
                    else if (info.offset.x > 60) go(-1);
                  }}
                />
              </AnimatePresence>
            </div>
            <div className="wrap flex shrink-0 justify-between pb-[max(20px,env(safe-area-inset-bottom))]">
              <button type="button" className="pill pill-ghost" onClick={() => go(-1)}>
                Anterior
              </button>
              <button type="button" className="pill pill-ghost" onClick={() => go(1)}>
                Próxima
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
