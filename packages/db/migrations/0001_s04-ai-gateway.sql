CREATE TYPE "public"."ai_call_status" AS ENUM('ok', 'invalid_output', 'error');--> statement-breakpoint
CREATE TABLE "ai_calls" (
	"id" uuid PRIMARY KEY NOT NULL,
	"capability" text NOT NULL,
	"provider" text NOT NULL,
	"model" text NOT NULL,
	"prompt_id" uuid NOT NULL,
	"user_id" uuid,
	"attempt" integer NOT NULL,
	"is_fallback" boolean NOT NULL,
	"status" "ai_call_status" NOT NULL,
	"error_code" text,
	"input_tokens" integer NOT NULL,
	"output_tokens" integer NOT NULL,
	"cost_usd_estimate" numeric(12, 6) NOT NULL,
	"latency_ms" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ai_routes" (
	"capability" text PRIMARY KEY NOT NULL,
	"provider" text NOT NULL,
	"model" text NOT NULL,
	"params" jsonb NOT NULL,
	"fallback_provider" text,
	"fallback_model" text,
	"fallback_params" jsonb,
	"is_enabled" boolean DEFAULT true NOT NULL,
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "prompts" (
	"id" uuid PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"version" integer NOT NULL,
	"text" text NOT NULL,
	"output_schema_key" text NOT NULL,
	"suggested_model" text NOT NULL,
	"is_active" boolean DEFAULT false NOT NULL,
	"notes" text,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "prompts_key_version_unique" UNIQUE("key","version")
);
--> statement-breakpoint
ALTER TABLE "ai_calls" ADD CONSTRAINT "ai_calls_prompt_id_prompts_id_fk" FOREIGN KEY ("prompt_id") REFERENCES "public"."prompts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ai_calls_user_capability_created_index" ON "ai_calls" USING btree ("user_id","capability","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "prompts_one_active_per_key" ON "prompts" USING btree ("key") WHERE "prompts"."is_active";