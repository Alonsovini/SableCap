import Link from "next/link";
import type { Metadata } from "next";
import { getCatalog } from "@/lib/catalog";
import { Reveal, SplitText } from "@/components/Reveal";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = { title: "Fotografia", description: "Fotografia da Bia, SABLE CAB." };
export const revalidate = 3600;

/**
 * Página só com as fotos da Bia. As categorias já estão no banco; as fotos entram quando a pasta do Drive
 * (em boa resolução) for enviada. Enquanto isso, cada categoria mostra "Em curadoria".
 */
export default async function Fotografia() {
  const { photoCategories } = await getCatalog();
  return (
    <>
      <section className="wrap pt-28 pb-16 sm:pt-36">
        <Link href="/" className="pill pill-ghost">
          ← Início
        </Link>
        <span className="label mt-12 block">Fotografia · Bia</span>
        <SplitText as="h1" text="O olhar de quem fotografa" className="display mt-4 max-w-[12ch] text-[3.2rem] sm:text-8xl" />
        <Reveal>
          <p className="mt-6 max-w-[48ch] text-mute">
            Uma seleção do trabalho autoral da Bia, separada por categoria. Os trabalhos que fazemos juntos, com filme e
            Real time, estão na página inicial.
          </p>
        </Reveal>
        <nav aria-label="Categorias" className="mt-10 flex flex-wrap gap-2">
          {photoCategories.map((c) => (
            <a key={c.slug} href={`#${c.slug}`} className="pill pill-ghost">
              {c.name}
            </a>
          ))}
        </nav>
      </section>

      {photoCategories.map((c, i) => (
        <section key={c.slug} id={c.slug} className="scroll-mt-16 border-t border-line">
          <div className="wrap grid gap-8 py-16 sm:py-24 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
            <div>
              <span className="label tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="display mt-3 text-5xl sm:text-7xl">{c.name}</h2>
              <p className="mt-4 max-w-[32ch] text-mute">{c.description}</p>
            </div>
            <Reveal className="grid grid-cols-3 gap-3">
              {["2 / 3", "3 / 2", "4 / 5"].map((a, j) => (
                <div
                  key={a}
                  className={`flex items-center justify-center border border-line bg-umber ${j === 1 ? "col-span-2" : ""}`}
                  style={{ aspectRatio: a }}
                >
                  {j === 0 && <span className="label text-center">Em curadoria</span>}
                </div>
              ))}
            </Reveal>
          </div>
        </section>
      ))}
      <Footer />
    </>
  );
}
