/**
 * Filmes completos (arquivos próprios, não Vimeo). Cada entrada liga um arquivo da pasta de origem a um projeto.
 * `credit` vem da pasta: a raiz é do Alonso e "Trabalhos Carlos" é do Carlos.
 * `pnpm films:import <pasta>` converte para H.264 1080p (toca em qualquer navegador) em media/films/.
 */
export interface FilmDef {
  project: string;
  source: string; // caminho relativo à pasta de origem
  title: string;
  credit: "Alonso" | "Carlos";
}

export const FILMS: FilmDef[] = [
  { project: "mandy", source: "AfterMovie - Mandy.mov", title: "Aftermovie", credit: "Alonso" },
  { project: "casamento", source: "Casamento_LeandroFabiana.mp4", title: "Leandro e Fabiana", credit: "Alonso" },
  { project: "corehaus", source: "Core Haus Sexta.mp4", title: "Core Haus Sexta", credit: "Alonso" },
  { project: "explore", source: "Explore Mode GoldBergh - V2.mp4", title: "Explore Mode GoldBergh", credit: "Alonso" },
  { project: "goldko", source: "GoldKo - Analia Franco.mov", title: "GoldKo Anália Franco", credit: "Alonso" },
  { project: "bliss", source: "Lançamento Bliss.mp4", title: "Lançamento Bliss", credit: "Alonso" },
  { project: "montt", source: "MonttCo Lançamento.mov", title: "Lançamento MonttCo", credit: "Alonso" },
  { project: "oxxo", source: "Oxxo - Red Bull.mp4", title: "Oxxo e Red Bull", credit: "Alonso" },
  { project: "six", source: "Six Luxury.mp4", title: "Six Luxury Summit", credit: "Alonso" },
  { project: "otelo", source: "Trabalhos Carlos/Academia Brasileira de Cinema ( Otelo) .mov", title: "Academia Brasileira de Cinema", credit: "Carlos" },
  { project: "otelo", source: "Trabalhos Carlos/Anúncio- Prêmio Otelo.mov", title: "Anúncio Prêmio Grande Otelo", credit: "Carlos" },
  { project: "casacor", source: "Trabalhos Carlos/Anúncio CasaCor 2026.mov", title: "Anúncio CasaCor 2026", credit: "Carlos" },
  { project: "casacor", source: "Trabalhos Carlos/Espaço CasaCor 2026.mov", title: "Espaço CasaCor 2026", credit: "Carlos" },
  { project: "f1", source: "Trabalhos Carlos/Anúncio F1 - 2026 .mov", title: "Anúncio F1 2026", credit: "Carlos" },
  { project: "cortag", source: "Trabalhos Carlos/Cortag.mov", title: "Cortag", credit: "Carlos" },
  { project: "eucatex", source: "Trabalhos Carlos/Eucatex.mov", title: "Eucatex", credit: "Carlos" },
  { project: "quintoandar", source: "Trabalhos Carlos/QuintoAndar - Lilian .mov", title: "QuintoAndar Lilian", credit: "Carlos" },
];

/** Nome do arquivo convertido: films/<projeto>-<n>.mp4 (n conta os filmes do mesmo projeto). */
export function filmKeys() {
  const count = new Map<string, number>();
  return FILMS.map((f) => {
    const n = (count.get(f.project) ?? 0) + 1;
    count.set(f.project, n);
    return { ...f, key: `films/${f.project}-${n}.mp4`, poster: `films/${f.project}-${n}.jpg` };
  });
}
