CREATE TABLE "profile_scores" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"resume_score" integer NOT NULL,
	"linkedin_score" integer NOT NULL,
	"resume_breakdown" jsonb NOT NULL,
	"linkedin_breakdown" jsonb NOT NULL,
	"alignment_flags" jsonb NOT NULL,
	"recommendations" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "resumes" ADD COLUMN "name" varchar DEFAULT 'Untitled Resume' NOT NULL;