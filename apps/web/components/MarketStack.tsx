"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { CatalogMarket, CatalogProject } from "@sablecab/db/catalog";
import { PreviewVideo } from "./MediaFrame";
import { cssAspect, find, isPortrait } from "@/lib/media";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Entrada por mercado: um painel de tela cheia por mercado, preso no topo (sticky).
 * O painel seguinte sobe por cima e o anterior recua e escurece (GSAP ScrollTrigger).
 */
export function MarketStack({ markets, projects }: { markets: CatalogMarket[]; projects: CatalogProject[] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const panels = gsap.utils.toArray<HTMLElement>("[data-panel]");
      panels.forEach((panel, i) => {
        const next = panels[i + 1];
        if (!next) return;
        gsap.to(panel.querySelector("[data-panel-inner]"), {
          scale: 0.9,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-label="Portfólio por mercado" role="region">
      {markets.map((m, i) => {
        const list = projects.filter((p) => p.market === m.slug);
        const withPreview = list.filter((p) => find(p, "preview")).slice(0, 2);
        return (
          <section key={m.slug} data-panel className="sticky top-0 h-[100svh] min-h-[600px] overflow-hidden">
            <div
              data-panel-inner
              className="relative flex h-full origin-top flex-col border-t border-line bg-espresso"
              style={{
                background:
                  i % 2
                    ? "radial-gradient(70% 60% at 100% 0%, rgb(176 122 76 / .22), transparent 60%), #110b08"
                    : "radial-gradient(70% 60% at 0% 100%, rgb(176 122 76 / .18), transparent 60%), #1a110c",
              }}
            >
              <div className="wrap flex flex-1 flex-col justify-between gap-6 pt-24 pb-10 lg:flex-row lg:items-end lg:gap-16">
                <div className="flex flex-col gap-5 lg:max-w-[46%]">
                  <span className="label">
                    Mercado {String(i + 1).padStart(2, "0")} / {String(markets.length).padStart(2, "0")}
                  </span>
                  <h2 className="display text-[3.2rem] sm:text-7xl lg:text-[7.5rem]">{m.name}</h2>
                  <p className="max-w-[34ch] text-mute">{m.intro}</p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <Link href={`#${m.slug}`} className="pill pill-solid">
                      Ver {list.length} {list.length === 1 ? "projeto" : "projetos"}
                    </Link>
                  </div>
                </div>
                {/* Altura fixa pela tela; a largura sai do formato real de cada vídeo (9:16 estreito, 16:9 largo) */}
                <div className="flex h-[38svh] max-w-full shrink-0 items-end justify-end gap-3 overflow-hidden sm:h-[44svh] lg:h-[62svh] lg:max-w-[52%]">
                  {withPreview.map((p, j) => {
                    const pv = find(p, "preview")!;
                    const portrait = isPortrait(pv.aspect);
                    return (
                      <div
                        key={p.slug}
                        className={`min-w-0 ${portrait ? "h-full" : "h-[58%]"} ${j === 1 ? "mb-8" : ""}`}
                        style={{ aspectRatio: cssAspect(pv.aspect) }}
                      >
                        <PreviewVideo
                          src={pv.storageKey}
                          poster={find(p, "poster")?.storageKey}
                          aspect={pv.aspect}
                          label={`Preview de ${p.name}`}
                          className="h-full w-full border border-line"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
