export type Kind = "photo" | "mix" | "film" | "live";

export interface CatalogMedia {
  type: "image" | "video";
  role: "cover" | "preview" | "photo" | "poster" | "film";
  storageKey: string;
  thumbKey?: string | null;
  width: number | null;
  height: number | null;
  aspect: string | null;
  duration?: number | null;
  title?: string | null;
  credit?: string | null;
  sizeBytes?: number | null;
  order: number;
}

export interface CatalogProject {
  slug: string;
  market: string | null;
  name: string;
  kind: Kind;
  coverKey: string | null;
  coverPad: string | null;
  vimeoId: string | null;
  featured: boolean;
  chapter: boolean;
  status: string | null;
  summary: string | null;
  links: { label: string; url: string }[];
  order: number;
  media: CatalogMedia[];
}

export interface CatalogMarket {
  slug: string;
  name: string;
  intro: string;
  order: number;
}

export interface PhotoCategory {
  slug: string;
  name: string;
  description: string;
  order: number;
}

export interface Catalog {
  generatedAt: string;
  markets: CatalogMarket[];
  projects: CatalogProject[];
  photoCategories: PhotoCategory[];
}
