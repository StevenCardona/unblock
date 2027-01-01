CREATE TYPE "public"."feature_key" AS ENUM('daily_stages', 'speaking_minutes', 'placement_retake', 'advanced_stats', 'streak_freezes_max');--> statement-breakpoint
CREATE TYPE "public"."feature_type" AS ENUM('boolean', 'quota');--> statement-breakpoint
CREATE TYPE "public"."usage_period" AS ENUM('day', 'month', 'lifetime');--> statement-breakpoint
CREATE TABLE "features" (
	"key" "feature_key" PRIMARY KEY NOT NULL,
	"type" "feature_type" NOT NULL,
	"description" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "plan_features" (
	"plan_key" text NOT NULL,
	"feature_key" "feature_key" NOT NULL,
	"enabled" boolean NOT NULL,
	"limit_value" integer,
	"period" "usage_period",
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "plan_features_plan_key_feature_key_pk" PRIMARY KEY("plan_key","feature_key")
);
--> statement-breakpoint
CREATE TABLE "plans" (
	"key" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "usage_counters" (
	"user_id" uuid NOT NULL,
	"feature_key" "feature_key" NOT NULL,
	"period_start" date NOT NULL,
	"used" integer NOT NULL,
	CONSTRAINT "usage_counters_user_id_feature_key_period_start_pk" PRIMARY KEY("user_id","feature_key","period_start")
);
--> statement-breakpoint
ALTER TABLE "plan_features" ADD CONSTRAINT "plan_features_plan_key_plans_key_fk" FOREIGN KEY ("plan_key") REFERENCES "public"."plans"("key") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plan_features" ADD CONSTRAINT "plan_features_feature_key_features_key_fk" FOREIGN KEY ("feature_key") REFERENCES "public"."features"("key") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usage_counters" ADD CONSTRAINT "usage_counters_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usage_counters" ADD CONSTRAINT "usage_counters_feature_key_features_key_fk" FOREIGN KEY ("feature_key") REFERENCES "public"."features"("key") ON DELETE no action ON UPDATE no action;