"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CatalogProject } from "@sablecab/db/catalog";
import { KIND_LABEL, cardAspect, cssAspect, find, mediaUrl, photosOf } from "@/lib/media";

/**
 * Cartão de projeto. A moldura usa o formato real do preview (9:16 ou 16:9) ou da primeira foto.
 * Em repouso mostra o logo da marca sobre o marrom; no hover (desktop) ou ao chegar no centro da tela (celular)
 * o preview em vídeo aparece por cima, em P&B que ganha cor.
 */
export function ProjectCard({ p, index, total }: { p: CatalogProject; index: number; total: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const preview = find(p, "preview");
  const poster = find(p, "poster");
  const cover = find(p, "cover");
  const firstPhoto = photosOf(p)[0];
  const aspect = cardAspect(p);
  const k = KIND_LABEL[p.kind];

  // Celular: ativa quando o cartão passa pelo meio da tela
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(hover: hover)").matches) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "-40% 0px -40% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = vid.current;
    if (!v || !preview) return;
    if (on && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (!v.src) v.src = mediaUrl(preview.storageKey);
      v.play().catch(() => {});
    } else v.pause();
  }, [on, preview]);

  const pad = p.coverPad ?? "14%";

  return (
    <Link
      ref={ref}
      href={`/projetos/${p.slug}`}
      onMouseEnter={() => setOn(true)}
      onMouseLeave={() => setOn(false)}
      onFocus={() => setOn(true)}
      onBlur={() => setOn(false)}
      className="group block"
      aria-label={`${p.name}, ${k.title}, ${index} de ${total}`}
    >
      <div
        className="relative overflow-hidden border border-line bg-umber"
        style={{ aspectRatio: cssAspect(aspect) }}
      >
        {/* luz quente no fundo, como na capa */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{ background: "radial-gradient(90% 70% at 80% 0%, rgb(176 122 76 / .28), transparent 70%)" }}
        />
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={mediaUrl(cover.storageKey)}
            alt=""
            loading="lazy"
            className={`absolute inset-0 h-full w-full transition-transform duration-[1.4s] ease-out-soft group-hover:scale-[1.04] ${
              pad === "0" ? "object-cover" : "object-contain"
            }`}
            style={{ padding: pad === "0" ? 0 : pad }}
          />
        ) : firstPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={mediaUrl(firstPhoto.thumbKey ?? firstPhoto.storageKey)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        ) : null}

        {preview && (
          <video
            ref={vid}
            muted
            loop
            playsInline
            preload="none"
            poster={poster ? mediaUrl(poster.storageKey) : undefined}
            className={`absolute inset-0 h-full w-full object-cover transition-[opacity,filter] duration-700 ${
              on ? "opacity-100 grayscale-0" : "opacity-0 grayscale"
            }`}
          />
        )}
        {!preview && firstPhoto && cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={mediaUrl(firstPhoto.storageKey)}
            alt=""
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover transition-[opacity,filter] duration-700 ${
              on ? "opacity-100 grayscale-0" : "opacity-0 grayscale"
            }`}
          />
        )}

        <span className="absolute top-3 left-3 rounded-full bg-espresso/70 px-3 py-1 text-[10px] font-bold tracking-[1.2px] uppercase backdrop-blur">
          {p.status === "em_preparacao" ? "Em preparação" : k.tag}
        </span>
        {preview && (
          <span className="absolute right-3 bottom-3 rounded-full border border-sand/50 px-2.5 py-1 text-[10px] font-bold tracking-[1.2px] uppercase">
            {preview.aspect}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1 pt-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
        <span className="font-display text-xl leading-tight sm:text-2xl">{p.name}</span>
        <span className="label tabular-nums">
          {String(index).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>
    </Link>
  );
}
