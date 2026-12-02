import Link from "next/link";
import { getCatalog } from "@/lib/catalog";
import { asset, find, isPortrait, mediaUrl } from "@/lib/media";
import { INSTAGRAM, WHATSAPP_LABEL, WHATSAPP_URL } from "@/lib/contact";
import { Hero, type HeroSlide } from "@/components/Hero";
import { Reveal, SplitText } from "@/components/Reveal";
import { PreviewVideo } from "@/components/MediaFrame";
import { MarketStack } from "@/components/MarketStack";
import { ProjectCard } from "@/components/ProjectCard";
import { Marquee } from "@/components/Marquee";
import { Counter } from "@/components/Counter";
import { ScrollLine } from "@/components/ScrollLine";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";

export const revalidate = 3600;

const BRANDS = [
  { src: asset("/assets/logo-oxxo.png"), alt: "Oxxo" },
  { src: asset("/assets/logo-f1.png"), alt: "Formula 1" },
  { src: asset("/assets/logo-explore.webp"), alt: "Explore Mode", tall: true },
  { src: asset("/assets/logo-goldko.png"), alt: "GoldKo" },
  { src: mediaUrl("logo-corehaus.webp"), alt: "Core Haus" },
  { src: asset("/assets/logo-quintoandar.png"), alt: "QuintoAndar" },
  { src: asset("/assets/logo-eucatex.png"), alt: "Eucatex" },
  { src: asset("/assets/logo-cortag.png"), alt: "Cortag" },
  { src: asset("/assets/logo-exporevestir.png"), alt: "Expo Revestir" },
  { src: asset("/assets/logo-abc.png"), alt: "Academia Brasileira de Cinema" },
  { src: mediaUrl("logo-nike.webp"), alt: "Nike" },
  { src: mediaUrl("logo-bliss.webp"), alt: "Bliss Club" },
  { src: mediaUrl("logo-montt.webp"), alt: "MonttCo" },
  { src: mediaUrl("logo-cimed.webp"), alt: "Cimed" },
  { src: mediaUrl("logo-six.webp"), alt: "Six Wowness Club", tall: true },
  { src: mediaUrl("logo-mandy.webp"), alt: "Mandy" },
];

const LENSES = [
  { t: "Cinema", d: "Filmes, campanhas e narrativas com direção própria." },
  { t: "Fotografia", d: "Imagem editorial, de produto e de evento, com olhar de autor." },
  { t: "Live & Real-Time", d: "Cobertura e edição entregues enquanto o evento acontece." },
];

const TEAM = [
  { n: "Alonso", r: "Filmmaker. Direção e vídeo." },
  { n: "Bia", r: "Fotografia." },
  { n: "Carlos", r: "Mobile. Conteúdo em Real time." },
];

const STEPS = ["Understand", "Concept", "Direct", "Produce", "Deliver"];

export default async function Home() {
  const { markets, projects } = await getCatalog();
  const f1 = projects.find((p) => p.chapter);
  const explore = projects.find((p) => p.featured);
  const regular = projects.filter((p) => p.market);

  const f1Preview = f1 && find(f1, "preview");
  const exPreview = explore && find(explore, "preview");
  const marketName = new Map(markets.map((m) => [m.slug, m.name]));

  // Capa: todos os previews (destaque e F1 primeiro), cada um com o formato medido
  const heroSlides: HeroSlide[] = [...projects]
    .sort((a, b) => Number(b.featured || b.chapter) - Number(a.featured || a.chapter))
    .flatMap((p) => {
      const pv = find(p, "preview");
      if (!pv?.aspect) return [];
      const market = p.market ? (marketName.get(p.market) ?? "") : p.featured ? "Destaque" : "Capítulo";
      return [{ slug: p.slug, name: p.name, market, src: pv.storageKey, poster: find(p, "poster")?.storageKey ?? null, aspect: pv.aspect }];
    });

  return (
    <>
      <Hero portrait={heroSlides.filter((x) => isPortrait(x.aspect))} landscape={heroSlides.filter((x) => !isPortrait(x.aspect))} />

      {/* Capítulo Formula 1 */}
      {f1 && (
        <section id="f1" className="relative scroll-mt-16 overflow-hidden border-b border-line bg-umber py-20 sm:py-28">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(60% 50% at 85% 10%, rgb(176 122 76 / .25), transparent 70%)" }}
          />
          <div className="wrap relative grid items-center gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
            <div className="flex flex-col gap-6">
              <Reveal>
                <span className="label">Capítulo</span>
              </Reveal>
              <SplitText as="h2" text="Formula 1" className="display text-[3.6rem] sm:text-8xl lg:text-[8.5rem]" />
              <Reveal delay={0.1}>
                <p className="label !text-sand">Grande Prêmio de São Paulo · Interlagos</p>
              </Reveal>
              <Reveal delay={0.15}>
                <p className="max-w-[44ch] text-lg text-mute">{f1.summary}</p>
              </Reveal>
              <Reveal delay={0.2} className="grid grid-cols-3 gap-4 border-t border-line pt-6">
                <div>
                  <div className="display text-5xl sm:text-6xl">
                    <Counter to={3} />
                  </div>
                  <span className="label">Dias de cobertura</span>
                </div>
                <div>
                  <div className="display text-5xl sm:text-6xl">
                    <Counter to={3} />
                  </div>
                  <span className="label">Frentes: filme, foto e mobile</span>
                </div>
                <div>
                  <div className="display text-5xl sm:text-6xl">1</div>
                  <span className="label">Visão criativa</span>
                </div>
              </Reveal>
              <Reveal delay={0.25}>
                <span className="inline-flex rounded-full border border-glow px-4 py-1.5 text-[11px] font-bold tracking-[1.2px] text-glow uppercase">
                  Em preparação
                </span>
              </Reveal>
            </div>
            {f1Preview && (
              <Reveal className="mx-auto w-full max-w-[380px] lg:mr-0">
                <PreviewVideo
                  src={f1Preview.storageKey}
                  poster={find(f1, "poster")?.storageKey}
                  aspect={f1Preview.aspect}
                  label="Preview da cobertura da Formula 1"
                  className="border border-line"
                />
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* Marcas: logo depois do hero e da F1, para quem chega ver com quem já trabalhamos */}
      <section id="marcas" className="py-16 sm:py-24">
        <div className="wrap mb-6">
          <span className="label">Marcas</span>
        </div>
        <Marquee items={BRANDS} />
      </section>

      {/* Casa criativa: seção clara para respirar */}
      <section className="bg-paper py-20 text-espresso sm:py-32">
        <div className="wrap grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-24">
          <Reveal>
            <p className="text-[1.6rem] leading-[1.3] font-normal tracking-[-0.01em] text-balance sm:text-[2.6rem] sm:leading-[1.2]">
              Casa criativa independente de produção audiovisual. Conectamos direção, criação e produção para desenvolver
              universos visuais, narrativas cinematográficas e experiências de marca.
            </p>
          </Reveal>
          <dl className="grid content-start gap-6">
            {LENSES.map((l, i) => (
              <Reveal key={l.t} delay={i * 0.08} className="border-t border-line-dark pt-4">
                <dt className="text-[12px] font-bold tracking-[1.2px] uppercase">{l.t}</dt>
                <dd className="mt-1 text-espresso/70">{l.d}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
        <div className="wrap mt-16 flex flex-wrap gap-3">
          <Link href="#sports" className="pill pill-dark">
            Ver o portfólio
          </Link>
          <Link href="/fotografia" className="pill border-espresso/30 text-espresso hover:border-espresso">
            Fotografias
          </Link>
        </div>
      </section>

      {/* Entrada por mercado: em diagonal, alternando esquerda e direita */}
      <MarketStack markets={markets} projects={regular} />

      {/* Destaque Explore Mode */}
      {explore && (
        <section id="explore" className="relative scroll-mt-16 border-t border-line bg-espresso py-20 sm:py-32">
          <div className="wrap grid items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
            <div className="flex flex-col gap-6 lg:order-1">
              <Reveal>
                <span className="label">Destaque · Entrega única</span>
              </Reveal>
              <SplitText as="h2" text="Explore Mode" className="display text-[3.4rem] sm:text-8xl" />
              <Reveal delay={0.1}>
                <p className="max-w-[46ch] text-lg text-mute">{explore.summary}</p>
              </Reveal>
              <Reveal delay={0.15}>
                <ul className="max-w-[46ch] border-t border-line">
                  {[
                    ["Filme", "Aftermovie"],
                    ["Fotografia", "10 imagens selecionadas"],
                    ["Real time", "Conteúdo feito pelo celular"],
                  ].map(([a, b]) => (
                    <li key={a} className="flex justify-between gap-4 border-b border-line py-3 text-sm">
                      <span className="label !text-sand">{a}</span>
                      <span className="text-mute">{b}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={0.2} className="flex flex-wrap gap-2.5">
                <Link href={`/projetos/${explore.slug}#filme`} className="pill pill-solid">
                  Assistir o filme
                </Link>
                <Link href={`/projetos/${explore.slug}#fotos`} className="pill pill-ghost">
                  Ver as fotos
                </Link>
                {explore.links.map((l) => (
                  <a key={l.url} href={l.url} target="_blank" rel="noopener" className="pill pill-ghost">
                    {l.label}
                  </a>
                ))}
              </Reveal>
            </div>
            {exPreview && (
              <Reveal className="mx-auto w-full max-w-[400px]">
                <Link href={`/projetos/${explore.slug}`} aria-label="Abrir Explore Mode">
                  <PreviewVideo
                    src={exPreview.storageKey}
                    poster={find(explore, "poster")?.storageKey}
                    aspect={exPreview.aspect}
                    label="Preview do Explore Mode"
                    className="border border-line"
                  />
                </Link>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* Uma cena por mercado */}
      {markets.map((m) => {
        const list = regular.filter((p) => p.market === m.slug);
        return (
          <section key={m.slug} id={m.slug} className="wrap scroll-mt-16 border-t border-line py-20 sm:py-28">
            <div className="mb-10 grid gap-4 sm:mb-14 lg:grid-cols-[1.4fr_1fr] lg:items-end">
              <div>
                <span className="label">Mercado</span>
                <SplitText as="h2" text={m.name} className="display mt-3 text-[2.8rem] sm:text-7xl" />
              </div>
              <Reveal>
                <p className="max-w-[36ch] text-mute">{m.intro}</p>
              </Reveal>
            </div>
            {/* Retrato (9:16) ocupa 1 coluna; paisagem (16:9) ocupa 2. O formato vem do banco. */}
            <div className="grid grid-flow-dense grid-cols-2 items-start gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {list.map((p, i) => {
                const prev = find(p, "preview");
                const wide = prev ? !isPortrait(prev.aspect) : false;
                return (
                  <Reveal key={p.slug} delay={(i % 4) * 0.06} className={wide ? "col-span-2" : ""}>
                    <ProjectCard p={p} index={i + 1} total={list.length} />
                  </Reveal>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Time */}
      <section id="time" className="wrap py-20 sm:py-28">
        <span className="label">Time</span>
        <dl className="mt-6 grid gap-6 sm:grid-cols-3">
          {TEAM.map((t, i) => (
            <Reveal key={t.n} delay={i * 0.08} className="border-t border-line pt-4">
              <dt className="display text-4xl sm:text-5xl">{t.n}</dt>
              <dd className="mt-2 text-mute">{t.r}</dd>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* Fecho */}
      <section className="wrap pb-24 sm:pb-36">
        <ol aria-label="Abordagem" className="flex flex-wrap items-center gap-y-2">
          {STEPS.map((s, i) => (
            <li key={s} className="flex items-center">
              {i > 0 && <span className="mx-3 text-glow sm:mx-5">→</span>}
              <Reveal delay={i * 0.07}>
                <span className="text-xl font-normal tracking-[-0.01em] sm:text-3xl">{s}</span>
              </Reveal>
            </li>
          ))}
        </ol>
        <ScrollLine
          text="One vision. Multiple creative possibilities."
          className="mt-12 max-w-[20ch] text-[2.2rem] leading-[1.1] font-normal tracking-[-0.02em] text-balance sm:text-6xl"
        />
      </section>

      {/* Contato */}
      <section
        id="contato"
        className="relative scroll-mt-16 overflow-hidden border-t border-line py-20 sm:py-32"
        style={{
          background:
            "radial-gradient(70% 90% at 92% 6%, rgb(176 122 76 / .45), transparent 64%), linear-gradient(165deg, #21140d 0%, #130c08 52%, #0e0906 100%)",
        }}
      >
        <div className="wrap relative grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-24">
          <div>
            <span className="label">Contato</span>
            <SplitText as="h2" text="Vamos conversar" className="display mt-4 mb-7 max-w-[8ch] text-[3.6rem] sm:text-8xl" />
            <Reveal>
              <p className="mb-4 max-w-[40ch]">
                Cobertura de eventos e o 360 do audiovisual de uma marca, do conceito à entrega final. Entramos no projeto de
                ponta a ponta ou em etapas específicas.
              </p>
              <p className="max-w-[40ch] text-mute">Conte o que você precisa. Alinhamos conceito e escopo e voltamos com uma proposta.</p>
            </Reveal>
            <Reveal delay={0.1}>
              <ul className="mt-10 max-w-[420px] border-t border-line">
                <li className="border-b border-line">
                  <a href={WHATSAPP_URL} target="_blank" rel="noopener" className="group flex items-baseline justify-between gap-4 py-4">
                    <span className="label">WhatsApp</span>
                    <span className="transition-colors group-hover:text-glow">{WHATSAPP_LABEL}</span>
                  </a>
                </li>
                <li className="border-b border-line">
                  <a href={INSTAGRAM.url} target="_blank" rel="noopener" className="group flex items-baseline justify-between gap-4 py-4">
                    <span className="label">Instagram</span>
                    <span className="transition-colors group-hover:text-glow">{INSTAGRAM.handle}</span>
                  </a>
                </li>
              </ul>
            </Reveal>
          </div>
          <Reveal>
            <Contact />
          </Reveal>
        </div>
      </section>

      <Footer />
    </>
  );
}
