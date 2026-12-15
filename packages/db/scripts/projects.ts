import type { CatalogMarket, Kind, PhotoCategory } from "../src/catalog-types";

/** Fonte única dos projetos. `pnpm catalog` lê a mídia de cada um e gera data/catalog.json. */
export const MARKETS: CatalogMarket[] = [
  { slug: "sports", name: "Sports & Lifestyle", intro: "Movimento, ritmo e corpo em foco. Nossa base mais forte.", order: 1 },
  { slug: "events", name: "Events & Culture", intro: "O instante certo, entregue com a atenção de um filme.", order: 2 },
  { slug: "hospitality", name: "Hospitality & Spaces", intro: "Espaços que se sentem antes de serem vistos.", order: 3 },
  { slug: "fashion", name: "Fashion & Beauty", intro: "Detalhe, textura e luz. Imagem que sustenta o produto sem ruído.", order: 4 },
];

export interface ProjectDef {
  slug: string;
  market: string | null;
  name: string;
  kind: Kind;
  preview?: string;
  cover?: string;
  coverPad?: string;
  vimeo?: string;
  photos?: string; // prefixo: <prefixo>-1..10
  featured?: boolean;
  chapter?: boolean;
  status?: string;
  summary?: string;
  links?: { label: string; url: string }[];
}

export const PROJECTS: ProjectDef[] = [
  { slug: "nike", market: "sports", name: "Nike", kind: "photo", cover: "logo-nike", coverPad: "16%", photos: "nike" },
  { slug: "cimed", market: "sports", name: "Cimed", kind: "photo", cover: "logo-cimed", coverPad: "14%", photos: "cimed" },
  { slug: "corehaus", market: "sports", name: "Core Haus", kind: "mix", preview: "corehaus", cover: "logo-corehaus", coverPad: "12%", vimeo: "1249813960", photos: "corehaus" },
  { slug: "goldko", market: "events", name: "GoldKo", kind: "mix", preview: "goldko", cover: "logo-goldko", coverPad: "16%", vimeo: "1249814386", photos: "goldko" },
  { slug: "oxxo", market: "events", name: "Oxxo", kind: "mix", preview: "oxxo", cover: "logo-oxxo", coverPad: "10%", vimeo: "1249813936" },
  { slug: "mandy", market: "events", name: "Mandy Bolos", kind: "film", preview: "mandy", cover: "logo-mandy", coverPad: "14%", vimeo: "1249813937" },
  { slug: "otelo", market: "events", name: "Prêmio Grande Otelo", kind: "live", preview: "otelo", cover: "logo-otelo", vimeo: "1250019103" },
  { slug: "eucatex", market: "events", name: "Eucatex (Expo Revestir)", kind: "live", preview: "eucatex", cover: "logo-exporevestir" },
  { slug: "cortag", market: "events", name: "Cortag", kind: "live", preview: "cortag", cover: "logo-cortag" },
  { slug: "six", market: "hospitality", name: "Six Luxury Summit", kind: "mix", preview: "six", cover: "logo-six", coverPad: "14%", photos: "six" },
  { slug: "casacor", market: "hospitality", name: "CasaCor 2026", kind: "live", preview: "casacor", cover: "logo-casacor", vimeo: "1250019104" },
  { slug: "casamento", market: "hospitality", name: "Casamento em restaurante", kind: "film", preview: "casamento", cover: "casamento-cover", coverPad: "0", vimeo: "1249813939" },
  { slug: "quintoandar", market: "hospitality", name: "QuintoAndar", kind: "live", preview: "quintoandar", cover: "logo-quintoandar" },
  { slug: "montt", market: "fashion", name: "MonttCo", kind: "film", preview: "montt", cover: "logo-montt", coverPad: "10%", vimeo: "1249813940" },
  { slug: "bliss", market: "fashion", name: "Bliss", kind: "mix", preview: "bliss", cover: "logo-bliss", coverPad: "12%", vimeo: "1249814311", photos: "bliss" },
  {
    slug: "explore", market: null, name: "Explore Mode", kind: "mix", preview: "explore", vimeo: "1251726113", photos: "explore", featured: true,
    summary: "Lançamento de uma coleção no JK Iguatemi. Nossa entrega mais recente: filme, fotografia e conteúdo em Real time, sob uma única visão criativa.",
    links: [
      { label: "Real time 1", url: "https://drive.google.com/file/d/1DtjP8m3wSzfnCk4HDD_dQcyzfQ5IEGtS/view" },
      { label: "Real time 2", url: "https://drive.google.com/file/d/1WstuF5gPHfd3S_mzdkV39ODv01y1HTRK/view" },
    ],
  },
  {
    slug: "f1", market: null, name: "Formula 1", kind: "live", preview: "f1", cover: "logo-f1", coverPad: "5%", chapter: true, status: "em_preparacao",
    summary: "Três dias de cobertura, com cinema, fotografia e Live trabalhando juntos e entregando tudo em Real time.",
  },
];

/** Página /fotografia (Bia). As fotos chegam quando a pasta do Drive for enviada. */
export const PHOTO_CATEGORIES: PhotoCategory[] = [
  { slug: "esporte", name: "Esporte", description: "Atletas, treinos e competições.", order: 1 },
  { slug: "eventos", name: "Eventos", description: "Eventos corporativos, culturais e casamentos.", order: 2 },
  { slug: "marcas", name: "Marcas", description: "Produto, campanha e conteúdo para marcas.", order: 3 },
  { slug: "estudio-retrato", name: "Estúdio e retrato", description: "Retratos com luz construída.", order: 4 },
  { slug: "festas", name: "Festas", description: "Aniversários adultos e despedidas de solteira.", order: 5 },
];
