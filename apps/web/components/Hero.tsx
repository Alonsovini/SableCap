"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { mediaUrl } from "@/lib/media";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HeroLight = dynamic(() => import("./HeroLight"), { ssr: false });

export type HeroSlide = { slug: string; name: string; market: string; src: string; poster: string | null; aspect: string };

const DURATION = 6; // segundos por vídeo

/**
 * Capa em vídeo, inspirada no hero de turismo.gov.st (linguagem, sem cópia):
 * 1. Carrossel de previews em tela cheia. Cada troca entra com uma cortina e um zoom-out (1.25 → 1).
 * 2. Ao rolar, a capa fica presa (pin) e o vídeo encolhe até virar um quadro no centro,
 *    com "SABLE CAB" gigante ao fundo e a assinatura embaixo (GSAP ScrollTrigger, scrub).
 * Celular usa os previews 9:16; telas largas usam os 16:9. Formato sempre do dado.
 */
export function Hero({ portrait, landscape }: { portrait: HeroSlide[]; landscape: HeroSlide[] }) {
  const root = useRef<HTMLElement>(null);
  const [slides, setSlides] = useState(portrait);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [light, setLight] = useState(false);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const timer = useRef<gsap.core.Tween | null>(null);
  const prev = useRef(0);

  // Escolhe a lista pelo formato da tela (e troca se a tela girar)
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (orientation: landscape)");
    const pick = () => {
      setSlides(mq.matches && landscape.length ? landscape : portrait);
      setActive(0);
    };
    pick();
    mq.addEventListener("change", pick);
    // Poeira 3D só no desktop: no celular os pontos ficavam por cima do vídeo
    if (window.matchMedia("(min-width: 768px)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = window.setTimeout(() => setLight(true), 1200);
      return () => {
        clearTimeout(id);
        mq.removeEventListener("change", pick);
      };
    }
    return () => mq.removeEventListener("change", pick);
  }, [portrait, landscape]);

  const go = useCallback((i: number) => setActive((i + slides.length) % slides.length), [slides.length]);

  // Troca de slide: cortina da direita + zoom-out no vídeo que entra; o que sai recua
  useGSAP(
    () => {
      const els = gsap.utils.toArray<HTMLElement>("[data-slide]");
      const before = prev.current;
      prev.current = active;
      const v = videos.current[active];
      if (v) {
        if (!v.getAttribute("src")) v.src = mediaUrl(slides[active].src);
        v.currentTime = 0;
        v.play().catch(() => {});
      }
      // o anterior fica embaixo até a cortina cobrir; os outros, escondidos
      els.forEach((el, i) => gsap.set(el, { zIndex: i === active ? 2 : i === before ? 1 : 0 }));
      const incoming = els[active];
      if (incoming && before !== active) {
        gsap.fromTo(
          incoming,
          { clipPath: "inset(0% 0% 0% 100%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.3,
            ease: "expo.inOut",
            onComplete: () => videos.current[before]?.pause(),
          },
        );
        gsap.fromTo(els[before]?.querySelector("video") ?? [], { scale: 1 }, { scale: 1.08, duration: 1.3, ease: "expo.inOut" });
      }
      // zoom-out no vídeo que entra (também no primeiro, ao abrir a página)
      gsap.fromTo(incoming?.querySelector("video") ?? [], { scale: 1.25 }, { scale: 1, duration: 2.8, ease: "power3.out" });

      // barra de progresso do slide atual
      gsap.set("[data-bar]", { scaleX: 0 });
      timer.current?.kill();
      timer.current = gsap.fromTo(
        `[data-bar="${active}"]`,
        { scaleX: 0 },
        { scaleX: 1, duration: DURATION, ease: "none", onComplete: () => go(active + 1) },
      );
      if (paused) timer.current.pause();
    },
    { scope: root, dependencies: [active, slides] },
  );

  useEffect(() => {
    if (!timer.current) return;
    if (paused) timer.current.pause();
    else timer.current.resume();
    const v = videos.current[active];
    if (v) (paused ? v.pause() : v.play().catch(() => {}));
  }, [paused, active]);

  // Scroll: pin + vídeo encolhe até virar quadro, palavra gigante ao fundo
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ mobile: "(max-width: 767px)", desktop: "(min-width: 768px)" }, (ctx) => {
        const { mobile } = ctx.conditions as { mobile: boolean };
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: "top top", end: "+=130%", pin: true, scrub: 0.8, anticipatePin: 1 },
        });
        // o quadro final tem o formato do vídeo: 9:16 no celular, 16:9 no desktop
        const vw = window.innerWidth, vh = window.innerHeight;
        const w = mobile ? vw * 0.78 : Math.min(vw * 0.56, vh * 0.56 * (16 / 9));
        const h = mobile ? w * (16 / 9) : w * (9 / 16);
        const side = ((vw - w) / 2 / vw) * 100;
        const top = Math.max(((vh - h) / 2 / vh) * 100 - 4, 6);
        const bottom = 100 - top - (h / vh) * 100;
        tl.to("[data-frame]", { clipPath: `inset(${top}% ${side}% ${bottom}% ${side}%)`, ease: "none" }, 0)
          .to("[data-intro]", { y: -60, opacity: 0, ease: "none", duration: 0.45 }, 0)
          .to("[data-dim]", { opacity: 0, ease: "none", duration: 0.5 }, 0)
          .fromTo("[data-word]", { yPercent: 30, opacity: 0, scale: 0.92 }, { yPercent: 0, opacity: 1, scale: 1, ease: "none" }, 0.1)
          .fromTo("[data-outro]", { y: 40, opacity: 0 }, { y: 0, opacity: 1, ease: "none", duration: 0.4 }, 0.6);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const cur = slides[active];

  return (
    <section ref={root} id="topo" aria-roledescription="carrossel" aria-label="Capa em vídeo" className="relative h-[100svh] min-h-[600px] overflow-hidden bg-espresso">
      <h1 className="sr-only">SABLE CAB. Creative Direction. Visual Production. Brand Experiences.</h1>

      {/* Palavra gigante que aparece atrás do quadro */}
      <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span data-word className="display text-[30vw] leading-none whitespace-nowrap text-sand/[.09] opacity-0 md:text-[19vw]">
          SABLE CAB
        </span>
      </div>

      {/* Quadro do vídeo: começa em tela cheia e encolhe com o scroll */}
      <div data-frame className="absolute inset-0 overflow-hidden" style={{ clipPath: "inset(0% 0% 0% 0%)" }}>
        <div data-stage className="absolute inset-0">
          {slides.map((s, i) => (
            <div key={`${s.slug}-${i}`} data-slide className="absolute inset-0 overflow-hidden" style={{ zIndex: i === 0 ? 2 : 0 }}>
              <video
                ref={(el) => {
                  videos.current[i] = el;
                }}
                muted
                loop
                playsInline
                preload={i === 0 ? "auto" : "none"}
                poster={s.poster ? mediaUrl(s.poster) : undefined}
                src={i === 0 ? mediaUrl(s.src) : undefined}
                className="h-full w-full object-cover will-change-transform"
                aria-hidden
              />
            </div>
          ))}
        </div>
        <div
          data-dim
          aria-hidden
          className="absolute inset-0 z-[3]"
          style={{ background: "linear-gradient(180deg, rgb(17 11 8 / .55) 0%, rgb(17 11 8 / .05) 35%, rgb(17 11 8 / .2) 60%, rgb(17 11 8 / .85) 100%)" }}
        />
        {light && <div className="absolute inset-0 z-[4]"><HeroLight /></div>}
      </div>

      {/* Estado inicial: título e controles do carrossel */}
      <div data-intro className="absolute inset-x-0 bottom-0 z-10 pb-[max(24px,env(safe-area-inset-bottom))]">
        <div className="wrap">
          <p className="label mb-4 !text-sand/80">SABLE CAB · Creative House</p>
          <p className="display text-[3.3rem] text-sand sm:text-7xl lg:text-[7.2rem]">
            One creative vision.
            <br />
            <em className="font-display not-italic text-sand/70">Multiple perspectives.</em>
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-sand/20 pt-4">
            <Link href={`/projetos/${cur?.slug ?? ""}`} className="group flex min-w-0 items-baseline gap-3">
              <span className="label !text-sand/70 tabular-nums">
                {String(active + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
              </span>
              <span className="truncate text-sm font-medium tracking-wide text-sand transition-colors group-hover:text-glow">
                {cur?.name} <span className="text-sand/50">· {cur?.market}</span>
              </span>
            </Link>
            <div className="flex items-center gap-2">
              <button type="button" className="pill pill-ghost !min-h-9 !px-4" onClick={() => go(active - 1)} aria-label="Vídeo anterior">
                ←
              </button>
              <button type="button" className="pill pill-ghost !min-h-9 !px-4" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
                {paused ? "Tocar" : "Pausar"}
              </button>
              <button type="button" className="pill pill-ghost !min-h-9 !px-4" onClick={() => go(active + 1)} aria-label="Próximo vídeo">
                →
              </button>
            </div>
          </div>
          {/* barras de progresso, uma por vídeo */}
          <div className="mt-3 flex gap-1.5" role="tablist" aria-label="Vídeos da capa">
            {slides.map((s, i) => (
              <button
                key={`${s.slug}-bar`}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-label={s.name}
                onClick={() => go(i)}
                className="relative h-6 flex-1"
              >
                <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-sand/25" />
                <span data-bar={i} className="absolute inset-x-0 top-1/2 h-px origin-left -translate-y-1/2 scale-x-0 bg-sand" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Estado final: assinatura embaixo do quadro */}
      <div data-outro className="pointer-events-none absolute inset-x-0 bottom-[7%] z-10 px-6 text-center opacity-0 md:bottom-[8%]">
        <p className="label !text-sand">Creative Direction · Visual Production · Brand Experiences</p>
        <p className="mt-3 text-sm text-mute">Casa criativa independente de produção audiovisual</p>
      </div>
    </section>
  );
}
