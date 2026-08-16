CREATE TABLE "outreach_campaigns" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"target_company" text NOT NULL,
	"target_role" text NOT NULL,
	"location" text NOT NULL,
	"job_description" text,
	"daily_cap" integer DEFAULT 15 NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"strategy" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "outreach_contacts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"campaign_id" varchar NOT NULL,
	"name" text NOT NULL,
	"headline" text,
	"company" text,
	"profile_url" text,
	"role_category" text DEFAULT 'unknown' NOT NULL,
	"relationship_basis" text,
	"priority_score" integer DEFAULT 0 NOT NULL,
	"priority_reason" text,
	"status" text DEFAULT 'suggested' NOT NULL,
	"draft_note" text,
	"draft_message" text,
	"notes" text,
	"sent_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "outreach_contacts" ADD CONSTRAINT "outreach_contacts_campaign_id_outreach_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."outreach_campaigns"("id") ON DELETE cascade ON UPDATE no action;