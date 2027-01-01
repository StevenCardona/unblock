CREATE TYPE "public"."skill" AS ENUM('L', 'S', 'R', 'W');--> statement-breakpoint
CREATE TYPE "public"."error_group" AS ENUM('grammar', 'vocabulary', 'writing', 'pronunciation', 'comprehension', 'discourse');--> statement-breakpoint
CREATE TYPE "public"."cefr_level" AS ENUM('A1', 'A2', 'B1', 'B2', 'C1');--> statement-breakpoint
CREATE TYPE "public"."content_status" AS ENUM('draft', 'published');--> statement-breakpoint
CREATE TABLE "can_do_statements" (
	"key" text PRIMARY KEY NOT NULL,
	"theme_key" text NOT NULL,
	"skill" "skill" NOT NULL,
	"sublevel" integer NOT NULL,
	"text_es" text NOT NULL,
	"text_en" text NOT NULL,
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "error_categories" (
	"key" text PRIMARY KEY NOT NULL,
	"group" "error_group" NOT NULL,
	"name_es" text NOT NULL,
	"name_en" text NOT NULL,
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "role_scenarios" (
	"key" text PRIMARY KEY NOT NULL,
	"theme_key" text NOT NULL,
	"role" text NOT NULL,
	"technical_level" integer NOT NULL,
	"description" text NOT NULL,
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "seasons" (
	"cefr_level" "cefr_level" PRIMARY KEY NOT NULL,
	"status" "content_status" NOT NULL,
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "stages" (
	"id" uuid PRIMARY KEY NOT NULL,
	"world_id" uuid NOT NULL,
	"sort_order" integer NOT NULL,
	"title_es" text NOT NULL,
	"title_en" text NOT NULL,
	"can_do_keys" text[] NOT NULL,
	"is_final_challenge" boolean NOT NULL,
	"status" "content_status" NOT NULL,
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "stages_world_id_sort_order_unique" UNIQUE("world_id","sort_order")
);
--> statement-breakpoint
CREATE TABLE "tips" (
	"key" text PRIMARY KEY NOT NULL,
	"theme_key" text NOT NULL,
	"roles" text[],
	"seniority_min" integer NOT NULL,
	"seniority_max" integer NOT NULL,
	"text_es" text NOT NULL,
	"text_en" text NOT NULL,
	"status" "content_status" NOT NULL,
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "world_guides" (
	"theme_key" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"job_role" text NOT NULL,
	"personality" text NOT NULL,
	"illustration_key" text NOT NULL,
	"base_lines" jsonb NOT NULL,
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "worlds" (
	"id" uuid PRIMARY KEY NOT NULL,
	"season_level" "cefr_level" NOT NULL,
	"theme_key" text NOT NULL,
	"name" text NOT NULL,
	"description_es" text NOT NULL,
	"description_en" text NOT NULL,
	"illustration_key" text NOT NULL,
	"sort_order" integer NOT NULL,
	"status" "content_status" NOT NULL,
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "worlds_season_level_theme_key_unique" UNIQUE("season_level","theme_key")
);
--> statement-breakpoint
ALTER TABLE "can_do_statements" ADD CONSTRAINT "can_do_statements_theme_key_world_guides_theme_key_fk" FOREIGN KEY ("theme_key") REFERENCES "public"."world_guides"("theme_key") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_scenarios" ADD CONSTRAINT "role_scenarios_theme_key_world_guides_theme_key_fk" FOREIGN KEY ("theme_key") REFERENCES "public"."world_guides"("theme_key") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stages" ADD CONSTRAINT "stages_world_id_worlds_id_fk" FOREIGN KEY ("world_id") REFERENCES "public"."worlds"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tips" ADD CONSTRAINT "tips_theme_key_world_guides_theme_key_fk" FOREIGN KEY ("theme_key") REFERENCES "public"."world_guides"("theme_key") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "worlds" ADD CONSTRAINT "worlds_season_level_seasons_cefr_level_fk" FOREIGN KEY ("season_level") REFERENCES "public"."seasons"("cefr_level") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "worlds" ADD CONSTRAINT "worlds_theme_key_world_guides_theme_key_fk" FOREIGN KEY ("theme_key") REFERENCES "public"."world_guides"("theme_key") ON DELETE no action ON UPDATE no action;