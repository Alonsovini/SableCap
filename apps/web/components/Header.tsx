"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { NAV } from "@/lib/nav";
import { asset } from "@/lib/media";


const EASE = [0.2, 0.7, 0.2, 1] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) lenis?.stop();
    else lenis?.start();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
          scrolled && !open ? "bg-espresso/80 backdrop-blur-md" : "bg-transparent"
        }`}
        style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <Link href="/" className="block shrink-0" aria-label="SABLE CAB, início">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/assets/logo-sc.png")} alt="" width={465} height={380} className="h-10 w-auto sm:h-12" />
          </Link>
          <nav aria-label="Atalhos" className="hidden items-center gap-7 lg:flex">
            {NAV.slice(0, 2).concat(NAV.slice(6, 7)).map((n) => (
              <Link key={n.href} href={n.href} className="label !text-sand/80 transition-colors hover:!text-sand">
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/#contato" className="pill pill-ghost hidden sm:inline-flex">
              Contato
            </Link>
            <button
              type="button"
              className="pill pill-solid min-w-[96px]"
              aria-expanded={open}
              aria-controls="menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? "Fechar" : "Menu"}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-40 flex flex-col bg-espresso"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{ background: "radial-gradient(80% 60% at 90% 0%, rgb(176 122 76 / .35), transparent 65%)" }}
            />
            <nav aria-label="Seções" className="wrap relative flex flex-1 flex-col justify-center pt-20 pb-10">
              <ul className="flex flex-col">
                {NAV.map((n, i) => (
                  <li key={n.href} className="overflow-hidden border-b border-line">
                    <motion.div
                      initial={{ y: "100%" }}
                      animate={{ y: "0%" }}
                      transition={{ duration: 0.7, ease: EASE, delay: 0.15 + i * 0.045 }}
                    >
                      <Link
                        href={n.href}
                        onClick={() => setOpen(false)}
                        className="group flex items-baseline justify-between gap-4 py-3 sm:py-4"
                      >
                        <span className="display text-[2.1rem] transition-transform duration-500 ease-out-soft group-hover:translate-x-3 sm:text-5xl lg:text-6xl">
                          {n.label}
                        </span>
                        <span className="label tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                      </Link>
                    </motion.div>
                  </li>
                ))}
              </ul>
              <p className="label mt-8">Creative Direction. Visual Production. Brand Experiences.</p>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
