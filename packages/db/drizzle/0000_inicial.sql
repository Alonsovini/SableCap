CREATE TYPE "public"."media_role" AS ENUM('cover', 'preview', 'photo', 'poster', 'film');--> statement-breakpoint
CREATE TYPE "public"."media_type" AS ENUM('image', 'video');--> statement-breakpoint
CREATE TYPE "public"."project_kind" AS ENUM('photo', 'mix', 'film', 'live');--> statement-breakpoint
CREATE TABLE "markets" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"intro" text NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "markets_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "media" (
	"id" serial PRIMARY KEY NOT NULL,
	"project_id" integer NOT NULL,
	"type" "media_type" NOT NULL,
	"role" "media_role" NOT NULL,
	"storage_key" text NOT NULL,
	"thumb_key" text,
	"url" text,
	"title" text,
	"credit" text,
	"size_bytes" integer,
	"width" integer,
	"height" integer,
	"aspect" text,
	"duration" real,
	"order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "photo_categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "photo_categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "photos" (
	"id" serial PRIMARY KEY NOT NULL,
	"category_id" integer NOT NULL,
	"title" text,
	"storage_key" text NOT NULL,
	"thumb_key" text,
	"width" integer,
	"height" integer,
	"aspect" text,
	"order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "photos_storage_key_unique" UNIQUE("storage_key")
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"market_id" integer,
	"name" text NOT NULL,
	"kind" "project_kind" NOT NULL,
	"cover_key" text,
	"cover_pad" text,
	"vimeo_id" text,
	"featured" boolean DEFAULT false NOT NULL,
	"chapter" boolean DEFAULT false NOT NULL,
	"status" text,
	"summary" text,
	"links" text,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "projects_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "media" ADD CONSTRAINT "media_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "photos" ADD CONSTRAINT "photos_category_id_photo_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."photo_categories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_market_id_markets_id_fk" FOREIGN KEY ("market_id") REFERENCES "public"."markets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "media_project_key" ON "media" USING btree ("project_id","storage_key");