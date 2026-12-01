import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCatalog, getProject } from "@/lib/catalog";
import { KIND_LABEL, find, isPortrait, mediaUrl, photosOf } from "@/lib/media";
import { FilmPlayer, PreviewVideo, VimeoFrame } from "@/components/MediaFrame";

function fmtDuration(sec?: number | null) {
  if (!sec) return "";
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
import { Gallery } from "@/components/Gallery";
import { Reveal, SplitText } from "@/components/Reveal";
import { Footer } from "@/components/Footer";

export const revalidate = 3600;

export async function generateStaticParams() {
  const { projects } = await getCatalog();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { project } = await getProject((await params).slug);
  if (!project) return {};
  const poster = find(project, "poster") ?? photosOf(project)[0];
  return { title: project.name, openGraph: poster ? { images: [mediaUrl(poster.storageKey)] } : undefined };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { catalog, project: p } = await getProject((await params).slug);
  if (!p) notFound();

  const market = catalog.markets.find((m) => m.slug === p.market);
  const preview = find(p, "preview");
  const film = p.media.find((m) => m.role === "film" && m.storageKey.startsWith("vimeo:")) ?? null;
  const films = p.media.filter((m) => m.role === "film" && !m.storageKey.startsWith("vimeo:"));
  const photos = photosOf(p);
  const k = KIND_LABEL[p.kind];
  const back = p.market ? `/#${p.market}` : p.chapter ? "/#f1" : "/#explore";

  // Próximo projeto do mesmo mercado (ou o seguinte da lista)
  const pool = catalog.projects.filter((x) => (p.market ? x.market === p.market : x.market));
  const idx = pool.findIndex((x) => x.slug === p.slug);
  const next = pool[(idx + 1) % pool.length];

  return (
    <>
      <section className="wrap pt-28 pb-12 sm:pt-36">
        <Link href={back} className="pill pill-ghost">
          ← {market?.name ?? "Voltar"}
        </Link>
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <span className="label">{market?.name ?? (p.featured ? "Destaque · Entrega única" : "Capítulo")}</span>
            <SplitText as="h1" text={p.name} className="display mt-3 text-[3rem] sm:text-8xl" />
          </div>
          <Reveal className="flex flex-col gap-4">
            {p.summary && <p className="max-w-[44ch] text-mute">{p.summary}</p>}
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-line px-3 py-1 text-[11px] font-bold tracking-[1.2px] uppercase">{k.tag}</span>
              {preview && (
                <span className="rounded-full border border-line px-3 py-1 text-[11px] font-bold tracking-[1.2px] uppercase">
                  Preview {preview.aspect}
                </span>
              )}
              {photos.length > 0 && (
                <span className="rounded-full border border-line px-3 py-1 text-[11px] font-bold tracking-[1.2px] uppercase">
                  {photos.length} fotos
                </span>
              )}
              {p.status === "em_preparacao" && (
                <span className="rounded-full border border-glow px-3 py-1 text-[11px] font-bold tracking-[1.2px] text-glow uppercase">
                  Em preparação
                </span>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Filmes próprios, vindos do banco: cada um no seu formato (9:16 lado a lado, 16:9 na largura toda) */}
      {films.length > 0 && (
        <section id="filme" className="wrap scroll-mt-20 pb-16">
          <span className="label mb-5 block">{films.length > 1 ? `${films.length} filmes` : "Filme completo"}</span>
          <div className="grid grid-cols-1 items-start gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {films.map((f) => (
              <Reveal
                key={f.storageKey}
                className={isPortrait(f.aspect) ? "mx-auto w-full max-w-[440px] sm:max-w-none" : "sm:col-span-2 lg:col-span-3"}
              >
                <FilmPlayer
                  src={f.storageKey}
                  poster={f.thumbKey ?? find(p, "poster")?.storageKey ?? null}
                  aspect={f.aspect}
                  title={`${p.name}, ${f.title ?? "filme"}`}
                />
                <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <span className="font-display text-2xl">{f.title}</span>
                  <span className="label tabular-nums">
                    {f.aspect} · {fmtDuration(f.duration)}
                    {f.credit ? ` · ${f.credit}` : ""}
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
          {p.links.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-2.5">
              {p.links.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noopener" className="pill pill-ghost">
                  {l.label}
                </a>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Sem filme próprio: preview e filme do Vimeo lado a lado no desktop. Cada um no seu formato. */}
      {films.length === 0 && (preview || film) && (
        <section id="filme" className="wrap scroll-mt-20 pb-16">
          <div className={`grid items-start gap-6 ${preview && film ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]" : ""}`}>
            {preview && (
              <Reveal className={isPortrait(preview.aspect) ? "mx-auto w-full max-w-[420px]" : "w-full"}>
                <span className="label mb-3 block">Preview</span>
                <PreviewVideo
                  src={preview.storageKey}
                  poster={find(p, "poster")?.storageKey}
                  aspect={preview.aspect}
                  label={`Preview de ${p.name}`}
                  className="border border-line"
                />
              </Reveal>
            )}
            {film && p.vimeoId && (
              <Reveal className={isPortrait(film.aspect) ? "mx-auto w-full max-w-[420px]" : "w-full"}>
                <span className="label mb-3 block">Filme completo</span>
                <VimeoFrame id={p.vimeoId} aspect={film.aspect} title={`${p.name}, filme completo`} />
              </Reveal>
            )}
          </div>
          {p.links.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2.5">
              {p.links.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noopener" className="pill pill-ghost">
                  {l.label}
                </a>
              ))}
            </div>
          )}
        </section>
      )}

      {photos.length > 0 && (
        <section id="fotos" className="wrap scroll-mt-20 pb-20">
          <span className="label mb-5 block">Fotografia</span>
          <Gallery photos={photos} title={p.name} />
        </section>
      )}

      {next && next.slug !== p.slug && (
        <section className="border-t border-line">
          <Link href={`/projetos/${next.slug}`} className="wrap group flex items-end justify-between gap-6 py-14 sm:py-20">
            <div>
              <span className="label">Próximo projeto</span>
              <p className="display mt-3 text-4xl transition-transform duration-700 ease-out-soft group-hover:translate-x-3 sm:text-7xl">
                {next.name}
              </p>
            </div>
            <span className="pill pill-solid shrink-0">Abrir</span>
          </Link>
        </section>
      )}
      <Footer />
    </>
  );
}
