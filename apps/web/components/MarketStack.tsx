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
 * Entrada por mercado: um palco de tela cheia preso (pin) enquanto os mercados se sucedem.
 * Cada mercado fica parado na tela inteira por um trecho do scroll antes de trocar.
 * O fundo é um só para todos: só o conteúdo troca (sai subindo e esmaecendo, o próximo entra),
 * então não há linha nem corte de seção entre um mercado e outro. O scroll encaixa em cada mercado.
 */
export function MarketStack({ markets, projects }: { markets: CatalogMarket[]; projects: CatalogProject[] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const panels = gsap.utils.toArray<HTMLElement>("[data-panel]");
      const glow = root.current?.querySelector("[data-glow]");
      if (panels.length < 2) return;

      gsap.set(panels, { autoAlpha: 0 });
      gsap.set(panels[0], { autoAlpha: 1 });

      // Unidades de scroll: HOLD parado em cada mercado, MOVE na troca. Total ~2,5 telas para os 4 mercados.
      const HOLD = 0.4;
      const MOVE = 0.6;
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: () => `+=${window.innerHeight * (panels.length * HOLD + (panels.length - 1) * MOVE) * 0.75}`,
          pin: "[data-stage]",
          scrub: 0.4,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          snap: { snapTo: "labelsDirectional", duration: { min: 0.2, max: 0.5 }, delay: 0.05, ease: "power1.inOut" },
        },
      });

      tl.addLabel("m0").to({}, { duration: HOLD });
      panels.forEach((panel, i) => {
        const next = panels[i + 1];
        if (!next) return;
        const at = tl.duration();
        tl.to(panel.querySelectorAll("[data-text]"), { y: -50, autoAlpha: 0, stagger: 0.04, duration: MOVE * 0.55 }, at)
          .to(panel.querySelectorAll("[data-media]"), { y: -80, scale: 0.94, autoAlpha: 0, stagger: 0.06, duration: MOVE * 0.6 }, at)
          .set(next, { autoAlpha: 1 }, at + MOVE * 0.3)
          .set(panel, { autoAlpha: 0 }, at + MOVE * 0.7)
          .fromTo(
            next.querySelectorAll("[data-text]"),
            { y: 60, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, stagger: 0.05, duration: MOVE * 0.6 },
            at + MOVE * 0.4,
          )
          .fromTo(
            next.querySelectorAll("[data-media]"),
            { y: 100, scale: 1.04, autoAlpha: 0 },
            { y: 0, scale: 1, autoAlpha: 1, stagger: 0.07, duration: MOVE * 0.65 },
            at + MOVE * 0.35,
          );
        // A luz do fundo passeia devagar: o fundo muda sem parecer outra seção
        if (glow) tl.to(glow, { xPercent: i % 2 ? -15 : 15, yPercent: i % 2 ? 8 : -8, duration: MOVE }, at);
        tl.addLabel(`m${i + 1}`, at + MOVE).to({}, { duration: HOLD });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-label="Portfólio por mercado" role="region">
      <div data-stage className="relative h-[100svh] min-h-[600px] overflow-hidden bg-espresso">
        {/* Fundo único para todos os mercados */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            data-glow
            className="absolute -inset-[20%]"
            style={{
              background:
                "radial-gradient(45% 40% at 30% 65%, rgb(176 122 76 / .2), transparent 70%), radial-gradient(40% 35% at 80% 20%, rgb(176 122 76 / .1), transparent 70%)",
            }}
          />
        </div>

        {markets.map((m, i) => {
          const list = projects.filter((p) => p.market === m.slug);
          const withPreview = list.filter((p) => find(p, "preview")).slice(0, 2);
          return (
            <section
              key={m.slug}
              data-panel
              aria-label={m.name}
              className={`absolute inset-0 flex flex-col ${i > 0 ? "invisible opacity-0" : ""}`}
            >
              <div className="wrap flex flex-1 flex-col justify-between gap-6 pt-24 pb-10 lg:flex-row lg:items-end lg:gap-16">
                <div className="flex flex-col gap-5 lg:max-w-[46%]">
                  <span data-text className="label">
                    Mercado {String(i + 1).padStart(2, "0")} / {String(markets.length).padStart(2, "0")}
                  </span>
                  <h2 data-text className="display text-[3.2rem] sm:text-7xl lg:text-[7.5rem]">
                    {m.name}
                  </h2>
                  <p data-text className="max-w-[34ch] text-mute">
                    {m.intro}
                  </p>
                  <div data-text className="flex flex-wrap items-center gap-3 pt-2">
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
                        data-media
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
            </section>
          );
        })}
      </div>
    </div>
  );
}
