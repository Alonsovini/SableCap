"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HeroLight = dynamic(() => import("./HeroLight"), { ssr: false });

/** Capa: só a imagem do logo, em tela cheia. No scroll a imagem aproxima e escurece (GSAP ScrollTrigger). */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [light, setLight] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.requestIdleCallback?.(() => setLight(true)) ?? window.setTimeout(() => setLight(true), 600);
    return () => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : clearTimeout(id));
  }, []);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
      tl.to("[data-hero-img]", { scale: 1.12, yPercent: 8, ease: "none" }, 0)
        .to("[data-hero-shade]", { opacity: 0.85, ease: "none" }, 0)
        .to("[data-hero-cue]", { opacity: 0, y: -20, ease: "none" }, 0);
      gsap.from("[data-hero-img]", { scale: 1.08, opacity: 0, duration: 1.8, ease: "power3.out" });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="topo"
      className="relative h-[100svh] min-h-[560px] overflow-hidden"
      style={{ background: "radial-gradient(90% 55% at 70% 30%, #3a2416 0%, #1d120c 55%, #110b08 100%)" }}
    >
      <h1 className="sr-only">SABLE CAB</h1>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        data-hero-img
        src="/assets/hero.jpg"
        alt="SABLE CAB"
        width={1280}
        height={853}
        fetchPriority="high"
        className="absolute top-[40%] left-[-20%] h-auto w-[140%] max-w-none -translate-y-1/2 will-change-transform [mask-image:radial-gradient(60%_50%_at_50%_50%,#000_55%,transparent_100%)] md:inset-0 md:top-0 md:left-0 md:h-full md:w-full md:translate-y-0 md:object-cover md:object-[38%_50%] md:[mask-image:none]"
      />
      {light && <HeroLight />}
      <div
        data-hero-shade
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{ background: "linear-gradient(180deg, transparent 40%, #110b08 100%)" }}
      />
      <div data-hero-cue className="absolute inset-x-0 bottom-0 pb-[max(28px,env(safe-area-inset-bottom))]">
        <div className="wrap flex items-end justify-between">
          <span className="label !text-sand/80">Casa criativa independente</span>
          <span className="label flex items-center gap-3 !text-sand/80">
            Role
            <span className="relative block h-9 w-px overflow-hidden bg-line">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[cue_1.8s_ease-in-out_infinite] bg-sand" />
            </span>
          </span>
        </div>
      </div>
      <style>{`@keyframes cue{0%{transform:translateY(-100%)}100%{transform:translateY(200%)}}`}</style>
    </section>
  );
}
