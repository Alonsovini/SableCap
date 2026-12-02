import Link from "next/link";
import { NAV } from "@/lib/nav";
import { asset } from "@/lib/media";
import { INSTAGRAM, WHATSAPP_URL } from "@/lib/contact";

export function Footer() {
  return (
    <footer className="border-t border-line pt-14 pb-[max(40px,env(safe-area-inset-bottom))]">
      <div className="wrap grid gap-10 md:grid-cols-[1.4fr_1fr]">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/assets/logo-sable.png")} alt="SABLE CAB" width={857} height={136} className="h-auto w-full max-w-[520px]" />
          <p className="label mt-6">Creative Direction. Visual Production. Brand Experiences.</p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <a href={WHATSAPP_URL} target="_blank" rel="noopener" className="text-mute transition-colors hover:text-sand">
              WhatsApp
            </a>
            <a href={INSTAGRAM.url} target="_blank" rel="noopener" className="text-mute transition-colors hover:text-sand">
              Instagram
            </a>
          </div>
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
