import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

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
  category: text("category").notNull(), // 'trending' | 'thought_leadership' | 'personal_story' | 'industry_insight' | 'engagement' | 'tutorial'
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
