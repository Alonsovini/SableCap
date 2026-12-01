import type { Metadata, Viewport } from "next";
import { Host_Grotesk, Italiana } from "next/font/google";
import { Header } from "@/components/Header";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const italiana = Italiana({ weight: "400", subsets: ["latin"], variable: "--font-italiana", display: "swap" });
const host = Host_Grotesk({ subsets: ["latin"], variable: "--font-host", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")),
  title: { default: "SABLE CAB", template: "%s · SABLE CAB" },
  description: "SABLE CAB. Creative Direction. Visual Production. Brand Experiences.",
  openGraph: { title: "SABLE CAB", description: "One creative vision. Multiple perspectives.", images: ["/assets/hero.jpg"] },
};

export const viewport: Viewport = { themeColor: "#110b08", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${italiana.variable} ${host.variable}`}>
      <body className="grain">
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] pill pill-solid">
          Pular para o conteúdo
        </a>
        <SmoothScroll>
          <Header />
          <main id="conteudo">{children}</main>
        </SmoothScroll>
      </body>
    </html>
  );
}
