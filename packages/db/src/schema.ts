import {
  boolean, integer, pgEnum, pgTable, real, serial, text, timestamp, uniqueIndex,
} from "drizzle-orm/pg-core";

export const projectKind = pgEnum("project_kind", ["photo", "mix", "film", "live"]);
export const mediaType = pgEnum("media_type", ["image", "video"]);
export const mediaRole = pgEnum("media_role", ["cover", "preview", "photo", "poster", "film"]);

export const markets = pgTable("markets", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  intro: text("intro").notNull(),
  order: integer("order").notNull().default(0),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  marketId: integer("market_id").references(() => markets.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  kind: projectKind("kind").notNull(),
  coverKey: text("cover_key"),
  coverPad: text("cover_pad"),
  vimeoId: text("vimeo_id"),
  featured: boolean("featured").notNull().default(false),
  chapter: boolean("chapter").notNull().default(false),
  status: text("status"),
  summary: text("summary"),
  links: text("links"), // JSON: [{ label, url }]
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const media = pgTable(
  "media",
  {
    id: serial("id").primaryKey(),
    projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
    type: mediaType("type").notNull(),
    role: mediaRole("role").notNull(),
    storageKey: text("storage_key").notNull(),
    thumbKey: text("thumb_key"),
    url: text("url"),
    title: text("title"),
    credit: text("credit"),
    sizeBytes: integer("size_bytes"),
    width: integer("width"),
    height: integer("height"),
    aspect: text("aspect"),
    duration: real("duration"),
    order: integer("order").notNull().default(0),
  },
  (t) => [uniqueIndex("media_project_key").on(t.projectId, t.storageKey)],
);

export const photoCategories = pgTable("photo_categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  order: integer("order").notNull().default(0),
});

export const photos = pgTable("photos", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").notNull().references(() => photoCategories.id, { onDelete: "cascade" }),
  title: text("title"),
  storageKey: text("storage_key").notNull().unique(),
  thumbKey: text("thumb_key"),
  width: integer("width"),
  height: integer("height"),
  aspect: text("aspect"),
  order: integer("order").notNull().default(0),
});
