"use client";

import { useEffect, useRef } from "react";
import { cssAspect, mediaUrl } from "@/lib/media";

/**
 * Vídeo de preview no formato real (9:16, 16:9...), vindo do banco.
 * Só carrega perto da tela, toca mudo em loop e pausa fora dela. Mostra o poster antes.
 */
export function PreviewVideo({
  src, poster, aspect, className = "", fit = "cover", label,
}: { src: string; poster?: string | null; aspect: string | null; className?: string; fit?: "cover" | "contain"; label?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) v.src = mediaUrl(src);
          if (!reduce) v.play().catch(() => {});
        } else v.pause();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  return (
    <div className={`relative overflow-hidden bg-umber ${className}`} style={{ aspectRatio: cssAspect(aspect) }}>
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        poster={poster ? mediaUrl(poster) : undefined}
        aria-label={label}
        className={`absolute inset-0 h-full w-full ${fit === "cover" ? "object-cover" : "object-contain"}`}
      />
    </div>
  );
}

/** Filme completo do Vimeo, no formato real do filme (lido do oEmbed no seed). */
export function VimeoFrame({ id, aspect, title }: { id: string; aspect: string | null; title: string }) {
  return (
    <div className="relative w-full overflow-hidden bg-black" style={{ aspectRatio: cssAspect(aspect, "16 / 9") }}>
      <iframe
        src={`https://player.vimeo.com/video/${id}?title=0&byline=0&portrait=0&dnt=1`}
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        loading="lazy"
        title={title}
        className="absolute inset-0 h-full w-full border-0"
      />
    </div>
  );
}
