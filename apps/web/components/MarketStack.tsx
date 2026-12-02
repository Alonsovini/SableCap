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

const ratio = (aspect: string | null) => {
  const [w, h] = (aspect ?? "9:16").split(":").map(Number);
  return w / h;
};

/**
 * Entrada por mercado em diagonal: o primeiro à esquerda, o segundo mais abaixo à direita, e assim alternando.
 * Scroll normal (sem prender a tela). Cada mercado entra vindo do seu lado e os vídeos têm um parallax leve.
 * Fundo único, sem linhas entre os mercados.
 */
export function MarketStack({ markets, projects }: { markets: CatalogMarket[]; projects: CatalogProject[] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("[data-market]").forEach((el, i) => {
        const fromRight = i % 2 === 1;
        gsap.from(el.querySelectorAll("[data-text]"), {
          y: 40,
          autoAlpha: 0,
          stagger: 0.07,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 75%", once: true },
        });
        gsap.from(el.querySelectorAll("[data-media]"), {
          x: fromRight ? 60 : -60,
          y: 50,
          autoAlpha: 0,
          stagger: 0.1,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
        // Parallax: o vídeo anda um pouco dentro da moldura; o segundo anda mais que o primeiro
        el.querySelectorAll<HTMLElement>("[data-media]").forEach((m, j) => {
          gsap.fromTo(
            m.firstElementChild,
            { yPercent: j ? 5 : 3 },
            {
              yPercent: j ? -5 : -3,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      aria-label="Portfólio por mercado"
      role="region"
      className="relative overflow-hidden py-20 sm:py-28"
      style={{
        background:
          "radial-gradient(40% 30% at 15% 20%, rgb(176 122 76 / .16), transparent 70%), radial-gradient(40% 30% at 85% 60%, rgb(176 122 76 / .12), transparent 70%), #110b08",
      }}
    >
      <div className="wrap">
        <span className="label mb-10 block sm:mb-14">Mercados</span>
        {markets.map((m, i) => {
          const list = projects.filter((p) => p.market === m.slug);
          const withPreview = list.filter((p) => find(p, "preview")).slice(0, 2);
          const right = i % 2 === 1;
          // Um 9:16 e um 16:9 juntos: no celular cada um ganha a sua linha, senão o vertical fica estreito demais
          const mixed = new Set(withPreview.map((p) => isPortrait(find(p, "preview")!.aspect))).size > 1;
          return (
            <article
              key={m.slug}
              data-market
              aria-label={m.name}
              className={`relative flex w-[88%] flex-col gap-6 md:w-[46%] ${right ? "ml-auto" : ""} ${
                i > 0 ? "mt-16 md:-mt-[16svh]" : ""
              }`}
            >
              {/* Altura fixa pela tela; a largura sai do formato real de cada vídeo (9:16 estreito, 16:9 largo) */}
              {/* No celular a largura manda (cada vídeo cresce na proporção do seu formato, então nada sai da tela);
                  do tablet para cima a altura é fixa pela tela */}
              <div className={`flex w-full items-end gap-3 max-md:flex-wrap md:h-[44svh] lg:h-[54svh] ${right ? "justify-end" : ""}`}>
                {withPreview.map((p, j) => {
                  const pv = find(p, "preview")!;
                  const portrait = isPortrait(pv.aspect);
                  return (
                    <Link
                      key={p.slug}
                      href={`/projetos/${p.slug}`}
                      data-media
                      aria-label={`${p.name}: abrir projeto`}
                      className={`block min-w-0 overflow-hidden border border-line flex-[var(--r)_1_0%] md:flex-none ${portrait ? "md:h-full" : "md:h-[58%]"} ${
                        portrait && (withPreview.length === 1 || mixed) ? "max-md:max-w-[58%]" : ""
                      } ${mixed && !portrait ? "max-md:basis-full" : ""} ${j === 1 ? "mb-10" : ""}`}
                      style={{ aspectRatio: cssAspect(pv.aspect), ["--r" as string]: ratio(pv.aspect) }}
                    >
                      <PreviewVideo
                        src={pv.storageKey}
                        poster={find(p, "poster")?.storageKey}
                        aspect={pv.aspect}
                        label={`Preview de ${p.name}`}
                        className="h-full w-full scale-[1.12]"
                      />
                    </Link>
                  );
                })}
              </div>
              <div className={`flex flex-col gap-4 ${right ? "md:items-end md:text-right" : ""}`}>
                <span data-text className="label">
                  Mercado {String(i + 1).padStart(2, "0")} / {String(markets.length).padStart(2, "0")}
                </span>
                <h2 data-text className="display text-[2.8rem] leading-[0.95] sm:text-6xl lg:text-[5.5rem]">
                  {m.name}
                </h2>
                <p data-text className="max-w-[34ch] text-mute">
                  {m.intro}
                </p>
                <div data-text className="pt-1">
                  <Link href={`#${m.slug}`} className="pill pill-solid">
                    Ver {list.length} {list.length === 1 ? "projeto" : "projetos"}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
