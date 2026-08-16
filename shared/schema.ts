import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Resume data types
export interface ResumeContact {
  name: string;
  email: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  website?: string;
}

export interface ResumeBullet {
  id: string;
  text: string;
  modified?: boolean;
}

export interface ResumeRole {
  id: string;
  title: string;
  company: string;
  startDate: string;
  endDate: string;
  bullets: ResumeBullet[];
}

export interface ResumeEducation {
  id: string;
  degree: string;
  school: string;
  startDate: string;
  endDate: string;
}

export interface ParsedResume {
  contact: ResumeContact;
  summary: string;
  experience: ResumeRole[];
  skills: string[];
  education: ResumeEducation[];
}

// Users table (for authentication and LinkedIn OAuth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  linkedinId: text("linkedin_id").unique(),
  linkedinName: text("linkedin_name"),
  linkedinEmail: text("linkedin_email"),
  linkedinPicture: text("linkedin_picture"),
  linkedinHeadline: text("linkedin_headline"),
  linkedinAccessToken: text("linkedin_access_token"),
  linkedinRefreshToken: text("linkedin_refresh_token"),
  linkedinTokenExpiry: timestamp("linkedin_token_expiry"),
  linkedinConnected: text("linkedin_connected").notNull().default('false'), // 'true' | 'false'
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Personas table - AI writing personas
export const personas = pgTable("personas", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  linkedinProfileUrl: text("linkedin_profile_url"),
  writingStyle: jsonb("writing_style"), // { tone, avgLength, commonPhrases, structure, vocabulary }
  samplePosts: jsonb("sample_posts"), // array of posts used for analysis
  status: text("status").notNull().default('analyzing'), // 'analyzing' | 'ready' | 'failed'
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertPersonaSchema = createInsertSchema(personas).omit({
  id: true,
  createdAt: true,
}).extend({
  samplePosts: z.array(z.string()).min(3).max(15),
});

export type InsertPersona = z.infer<typeof insertPersonaSchema>;
export type Persona = typeof personas.$inferSelect;

// Posts table - Generated content
export const posts = pgTable("posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  personaId: varchar("persona_id").references(() => personas.id, { onDelete: 'cascade' }),
  content: text("content").notNull(),
  topic: text("topic").notNull(),
  variations: jsonb("variations"), // array of 3 content variations
  status: text("status").notNull().default('draft'), // 'draft' | 'scheduled' | 'published' | 'failed'
  scheduledFor: timestamp("scheduled_for"),
  publishedAt: timestamp("published_at"),
  linkedinPostId: text("linkedin_post_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  createdAt: true,
  publishedAt: true,
  linkedinPostId: true,
});

export type InsertPost = z.infer<typeof insertPostSchema>;
export type Post = typeof posts.$inferSelect;

// Resumes table - User saved resumes (multiple per user)
export const resumes = pgTable("resumes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  name: varchar("name").notNull().default('Untitled Resume'),
  parsedData: jsonb("parsed_data").notNull(), // ParsedResume JSON
  selectedTemplate: text("selected_template").notNull().default('classic'), // 'classic' | 'modern' | 'minimal'
  originalText: text("original_text"), // raw text from upload/paste
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertResumeSchema = createInsertSchema(resumes).omit({
  id: true,
  updatedAt: true,
});

export type InsertResume = z.infer<typeof insertResumeSchema>;
export type Resume = typeof resumes.$inferSelect;

// Tailored Resumes table - AI-tailored versions per job description
export const tailoredResumes = pgTable("tailored_resumes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  resumeId: varchar("resume_id").references(() => resumes.id, { onDelete: 'cascade' }).notNull(),
  jobDescription: text("job_description").notNull(),
  tailoredData: jsonb("tailored_data").notNull(), // partial ParsedResume — only modified sections
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertTailoredResumeSchema = createInsertSchema(tailoredResumes).omit({
  id: true,
  createdAt: true,
});

export type InsertTailoredResume = z.infer<typeof insertTailoredResumeSchema>;
export type TailoredResume = typeof tailoredResumes.$inferSelect;

// Analytics table - Post performance metrics
export const analytics = pgTable("analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").references(() => posts.id, { onDelete: 'cascade' }),
  views: integer("views").notNull().default(0),
  likes: integer("likes").notNull().default(0),
  comments: integer("comments").notNull().default(0),
  shares: integer("shares").notNull().default(0),
  engagementRate: integer("engagement_rate").notNull().default(0), // stored as percentage * 100
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAnalyticsSchema = createInsertSchema(analytics).omit({
  id: true,
  createdAt: true,
});

export type InsertAnalytics = z.infer<typeof insertAnalyticsSchema>;
export type Analytics = typeof analytics.$inferSelect;

// Content Ideas table - AI-generated daily post ideas
export const contentIdeas = pgTable("content_ideas", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ideaText: text("idea_text").notNull(),
  category: text("category").notNull(), // 'trending' | 'best_practice' | 'persona_based'
  targetPersonaId: varchar("target_persona_id").references(() => personas.id, { onDelete: 'cascade' }), // optional - specific persona suggestion
  reasoning: text("reasoning"), // why this idea is good (for UI tooltip)
  generatedAt: timestamp("generated_at").notNull().defaultNow(),
  used: text("used").notNull().default('false'), // 'true' | 'false' - track if user used this idea
});

export const insertContentIdeaSchema = createInsertSchema(contentIdeas).omit({
  id: true,
  generatedAt: true,
});

export type InsertContentIdea = z.infer<typeof insertContentIdeaSchema>;
export type ContentIdea = typeof contentIdeas.$inferSelect;

// Profile Scores table - Resume + LinkedIn scoring results
export const profileScores = pgTable("profile_scores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  resumeScore: integer("resume_score").notNull(),
  linkedinScore: integer("linkedin_score").notNull(),
  resumeBreakdown: jsonb("resume_breakdown").notNull(),
  linkedinBreakdown: jsonb("linkedin_breakdown").notNull(),
  alignmentFlags: jsonb("alignment_flags").notNull(),
  recommendations: jsonb("recommendations").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertProfileScoreSchema = createInsertSchema(profileScores).omit({
  id: true,
  createdAt: true,
});

export type InsertProfileScore = z.infer<typeof insertProfileScoreSchema>;
export type ProfileScore = typeof profileScores.$inferSelect;

export const outreachCampaigns = pgTable("outreach_campaigns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  targetCompany: text("target_company").notNull(),
  targetRole: text("target_role").notNull(),
  location: text("location").notNull(),
  jobDescription: text("job_description"),
  dailyCap: integer("daily_cap").notNull().default(15),
  status: text("status").notNull().default("active"),
  strategy: jsonb("strategy"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertOutreachCampaignSchema = createInsertSchema(outreachCampaigns).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  dailyCap: z.number().int().min(1).max(100).default(15),
  status: z.enum(["active", "archived"]).default("active"),
});
export type InsertOutreachCampaign = z.infer<typeof insertOutreachCampaignSchema>;
export type OutreachCampaign = typeof outreachCampaigns.$inferSelect;

export const outreachContacts = pgTable("outreach_contacts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  campaignId: varchar("campaign_id").notNull().references(() => outreachCampaigns.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  headline: text("headline"),
  company: text("company"),
  profileUrl: text("profile_url"),
  roleCategory: text("role_category").notNull().default("unknown"),
  relationshipBasis: text("relationship_basis"),
  priorityScore: integer("priority_score").notNull().default(0),
  priorityReason: text("priority_reason"),
  status: text("status").notNull().default("suggested"),
  draftNote: text("draft_note"),
  draftMessage: text("draft_message"),
  notes: text("notes"),
  sentAt: timestamp("sent_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertOutreachContactSchema = createInsertSchema(outreachContacts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  roleCategory: z
    .enum(["recruiter", "hiring_manager", "peer", "alumni", "community", "unknown"])
    .default("unknown"),
  status: z.enum(["suggested", "queued", "sent", "accepted", "replied", "declined", "skipped"]).default("suggested"),
  draftNote: z.string().max(300).nullable().optional(),
});
export type InsertOutreachContact = z.infer<typeof insertOutreachContactSchema>;
export type OutreachContact = typeof outreachContacts.$inferSelect;

export interface WarmPathStrategy {
  priorityCategories: Array<{ category: string; why: string }>;
  discoverySuggestions: string[];
  talkingPoints: string[];
  weeklyCadence: string;
  inboundContentThemes: string[];
  fallbackUsed?: boolean;
}

export interface WarmPathPrioritization {
  id: string;
  roleCategory: string;
  priorityScore: number;
  priorityReason: string;
  relationshipBasis: string | null;
}

export interface WarmPathDraft {
  note: string;
  message: string;
  fallbackUsed?: boolean;
}

// Scoring dimension types
export interface ResumeBreakdown {
  atsCompatibility: number;
  contentQuality: number;
  completeness: number;
  formattingClarity: number;
  impactRelevance: number;
  notes: Record<string, string>;
}

export interface LinkedInBreakdown {
  profileCompleteness: number;
  headlineStrength: number;
  aboutSummary: number;
  experienceQuality: number;
  socialProof: number;
  notes: Record<string, string>;
}

export interface AlignmentFlag {
  type: string;
  status: 'consistent' | 'inconsistent' | 'missing';
  detail: string;
}

export interface Recommendation {
  asset: 'resume' | 'linkedin' | 'both';
  dimension: string;
  priority: 'high' | 'medium' | 'low';
  action: string;
}
