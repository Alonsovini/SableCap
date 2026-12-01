"use client";

import { useEffect, useRef } from "react";

type Item = { src?: string; alt: string; tall?: boolean };

/**
 * Faixa de logos em loop contínuo, arrastável. Padrão "Logo Loop" (reactbits.dev), implementação própria:
 * o conjunto é duplicado e a posição volta ao início a cada metade, então o loop não tem fim para nenhum lado.
 * Arraste com o mouse ou o dedo (com inércia); depois de soltar, a faixa volta a andar sozinha.
 * O mouse em cima desacelera a faixa; o scroll vertical da página continua livre no celular (touch-action: pan-y).
 */
export function Marquee({ items, speed = 40 }: { items: Item[]; speed?: number }) {
  const track = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    const wrap = box.current;
    if (!el || !wrap) return;

    let x = 0;
    let half = el.scrollWidth / 2;
    let base = half / speed; // px por segundo: uma volta completa em `speed` segundos
    let vel = 0; // velocidade extra vinda do arraste (px/s)
    let dragging = false;
    let hover = false;
    let lastX = 0;
    let lastT = 0;
    let startX = 0;
    let moved = false;
    let prev = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (!dragging) {
        x += (base * (hover ? 0.25 : 1) + vel) * dt;
        vel *= Math.pow(0.04, dt); // a inércia some em ~1s
        if (Math.abs(vel) < 1) vel = 0;
      }
      if (half > 0) x = ((x % half) + half) % half; // sempre entre 0 e metade: loop sem fim
      el.style.transform = `translate3d(${-x}px,0,0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const down = (e: PointerEvent) => {
      dragging = true;
      moved = false;
      vel = 0;
      startX = lastX = e.clientX;
      lastT = performance.now();
      wrap.setPointerCapture(e.pointerId);
      wrap.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      if (Math.abs(e.clientX - startX) > 4) moved = true;
      x -= dx;
      vel = -dx / (Math.max(1, now - lastT) / 1000);
      lastX = e.clientX;
      lastT = now;
    };
    const up = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (wrap.hasPointerCapture(e.pointerId)) wrap.releasePointerCapture(e.pointerId);
      wrap.style.cursor = "";
      // Segurou parado antes de soltar: sem embalo. Senão, continua no embalo e volta ao ritmo normal.
      vel = performance.now() - lastT > 80 ? 0 : Math.max(-3000, Math.min(3000, vel)) - base;
    };
    // Um arraste não vira clique
    const click = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const enter = () => (hover = true);
    const leave = () => (hover = false);
    const resize = () => {
      half = el.scrollWidth / 2;
      base = half / speed;
    };

    wrap.addEventListener("pointerdown", down);
    wrap.addEventListener("pointermove", move);
    wrap.addEventListener("pointerup", up);
    wrap.addEventListener("pointercancel", up);
    wrap.addEventListener("click", click, true);
    wrap.addEventListener("mouseenter", enter);
    wrap.addEventListener("mouseleave", leave);
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      wrap.removeEventListener("pointerdown", down);
      wrap.removeEventListener("pointermove", move);
      wrap.removeEventListener("pointerup", up);
      wrap.removeEventListener("pointercancel", up);
      wrap.removeEventListener("click", click, true);
      wrap.removeEventListener("mouseenter", enter);
      wrap.removeEventListener("mouseleave", leave);
      ro.disconnect();
    };
  }, [speed]);

  const set = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-14 pr-14 sm:gap-24 sm:pr-24">
      {items.map((it) => (
        <li key={it.alt} className={`flex shrink-0 items-center ${it.tall ? "h-14 sm:h-20" : "h-8 sm:h-11"}`}>
          {it.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={it.src}
              alt={hidden ? "" : it.alt}
              draggable={false}
              className="pointer-events-none h-full w-auto max-w-none opacity-80"
            />
          ) : (
            <span className="font-display text-3xl whitespace-nowrap opacity-80 sm:text-4xl">{it.alt}</span>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <div
      ref={box}
      className="cursor-grab overflow-hidden border-y border-line py-10 select-none"
      style={{ maskImage: "linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)", touchAction: "pan-y" }}
      role="group"
      aria-label="Marcas com quem trabalhamos. Arraste para os lados para ver todas."
    >
      <div ref={track} className="flex w-max will-change-transform">
        {set(false)}
        {set(true)}
      </div>
    </div>
  );
}
