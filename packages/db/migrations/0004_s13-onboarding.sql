CREATE TYPE "public"."onboarding_question_type" AS ENUM('single', 'multi', 'open', 'slider', 'date', 'time');--> statement-breakpoint
CREATE TABLE "onboarding_answers" (
	"user_id" uuid NOT NULL,
	"question_key" text NOT NULL,
	"values" text[] NOT NULL,
	"answered_at" timestamp with time zone NOT NULL,
	CONSTRAINT "onboarding_answers_user_id_question_key_pk" PRIMARY KEY("user_id","question_key")
);
--> statement-breakpoint
CREATE TABLE "onboarding_options" (
	"question_key" text NOT NULL,
	"value" text NOT NULL,
	"sort_order" integer NOT NULL,
	"label_es" text NOT NULL,
	"label_en" text NOT NULL,
	"description_es" text,
	"description_en" text,
	"icon" text,
	"roles" text[],
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "onboarding_options_question_key_value_pk" PRIMARY KEY("question_key","value")
);
--> statement-breakpoint
CREATE TABLE "onboarding_questions" (
	"key" text PRIMARY KEY NOT NULL,
	"step" integer NOT NULL,
	"sort_order" integer NOT NULL,
	"type" "onboarding_question_type" NOT NULL,
	"title_es" text,
	"title_en" text,
	"description_es" text,
	"description_en" text,
	"label_es" text NOT NULL,
	"label_en" text NOT NULL,
	"config" jsonb NOT NULL,
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "birth_date" date;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "country" text;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "role" text;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "seniority" text;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "stack" text[];--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "goals" text[];--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "contexts" text[];--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "struggles" text[];--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "speaking_feeling" text;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "self_level" jsonb;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "initial_sublevels" jsonb;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "target_reason" text;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "target_date" date;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "daily_minutes" integer;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "reminder_time" time(0);--> statement-breakpoint
ALTER TABLE "onboarding_answers" ADD CONSTRAINT "onboarding_answers_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "onboarding_answers" ADD CONSTRAINT "onboarding_answers_question_key_onboarding_questions_key_fk" FOREIGN KEY ("question_key") REFERENCES "public"."onboarding_questions"("key") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "onboarding_options" ADD CONSTRAINT "onboarding_options_question_key_onboarding_questions_key_fk" FOREIGN KEY ("question_key") REFERENCES "public"."onboarding_questions"("key") ON DELETE no action ON UPDATE no action;