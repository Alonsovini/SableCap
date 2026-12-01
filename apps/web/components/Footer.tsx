import Link from "next/link";
import { NAV } from "@/lib/nav";

export function Footer() {
  return (
    <footer className="border-t border-line pt-14 pb-[max(40px,env(safe-area-inset-bottom))]">
      <div className="wrap grid gap-10 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="display text-6xl sm:text-8xl">SABLE CAB</p>
          <p className="label mt-4">Creative Direction. Visual Production. Brand Experiences.</p>
        </div>
        <nav aria-label="Rodapé" className="grid grid-cols-2 gap-x-6 gap-y-2 self-end">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="text-sm text-mute transition-colors hover:text-sand">
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
