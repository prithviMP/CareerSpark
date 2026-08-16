import { eq, desc, gte, and } from "drizzle-orm";
import { db } from "./db";
import {
  type User,
  type InsertUser,
  type Persona,
  type InsertPersona,
  type Post,
  type InsertPost,
  type Analytics,
  type InsertAnalytics,
  type ContentIdea,
  type InsertContentIdea,
  type Resume,
  type InsertResume,
  type TailoredResume,
  type InsertTailoredResume,
  type ProfileScore,
  type InsertProfileScore,
  type OutreachCampaign,
  type InsertOutreachCampaign,
  type OutreachContact,
  type InsertOutreachContact,
  users,
  personas,
  posts,
  analytics,
  contentIdeas,
  resumes,
  tailoredResumes,
  profileScores,
  outreachCampaigns,
  outreachContacts,
} from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // Persona methods
  getPersona(id: string): Promise<Persona | undefined>;
  getAllPersonas(): Promise<Persona[]>;
  createPersona(persona: InsertPersona): Promise<Persona>;
  updatePersona(id: string, updates: Partial<Persona>): Promise<Persona | undefined>;
  deletePersona(id: string): Promise<boolean>;

  // Post methods
  getPost(id: string): Promise<Post | undefined>;
  getAllPosts(status?: string): Promise<Post[]>;
  createPost(post: InsertPost): Promise<Post>;
  updatePost(id: string, updates: Partial<Post>): Promise<Post | undefined>;
  deletePost(id: string): Promise<boolean>;

  // Analytics methods
  getAnalytics(postId: string): Promise<Analytics | undefined>;
  getAllAnalytics(): Promise<Analytics[]>;
  createAnalytics(analytics: InsertAnalytics): Promise<Analytics>;

  // Content Ideas methods
  getRecentIdeas(hoursAgo?: number): Promise<ContentIdea[]>;
  createIdea(idea: InsertContentIdea): Promise<ContentIdea>;
  createIdeas(ideas: InsertContentIdea[]): Promise<ContentIdea[]>;
  markIdeaAsUsed(id: string): Promise<ContentIdea | undefined>;
  deleteOldIdeas(hoursAgo: number): Promise<void>;

  // Resume methods
  getResumeByUserId(userId: string): Promise<Resume | undefined>;
  listResumesByUserId(userId: string): Promise<Resume[]>;
  getResumeById(id: string): Promise<Resume | undefined>;
  upsertResume(userId: string, data: Omit<InsertResume, 'userId'>): Promise<Resume>;
  createResume(data: InsertResume): Promise<Resume>;
  updateResume(id: string, updates: Partial<Resume>): Promise<Resume | undefined>;
  deleteResume(id: string): Promise<void>;
  createTailoredResume(data: InsertTailoredResume): Promise<TailoredResume>;
  getLatestTailoredResume(resumeId: string): Promise<TailoredResume | undefined>;

  // Profile Score methods
  createProfileScore(data: InsertProfileScore): Promise<ProfileScore>;
  listProfileScores(userId: string): Promise<ProfileScore[]>;

  listOutreachCampaigns(userId: string): Promise<OutreachCampaign[]>;
  getOutreachCampaign(id: string): Promise<OutreachCampaign | undefined>;
  createOutreachCampaign(data: InsertOutreachCampaign): Promise<OutreachCampaign>;
  updateOutreachCampaign(id: string, updates: Partial<OutreachCampaign>): Promise<OutreachCampaign | undefined>;
  deleteOutreachCampaign(id: string): Promise<boolean>;
  listOutreachContacts(campaignId: string): Promise<OutreachContact[]>;
  createOutreachContacts(data: InsertOutreachContact[]): Promise<OutreachContact[]>;
  getOutreachContact(id: string): Promise<OutreachContact | undefined>;
  updateOutreachContact(id: string, updates: Partial<OutreachContact>): Promise<OutreachContact | undefined>;
  deleteOutreachContact(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const result = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  // Persona methods
  async getPersona(id: string): Promise<Persona | undefined> {
    const result = await db.select().from(personas).where(eq(personas.id, id)).limit(1);
    return result[0];
  }

  async getAllPersonas(): Promise<Persona[]> {
    return db.select().from(personas).orderBy(desc(personas.createdAt));
  }

  async createPersona(persona: InsertPersona): Promise<Persona> {
    const result = await db.insert(personas).values(persona).returning();
    return result[0];
  }

  async updatePersona(id: string, updates: Partial<Persona>): Promise<Persona | undefined> {
    const result = await db
      .update(personas)
      .set(updates)
      .where(eq(personas.id, id))
      .returning();
    return result[0];
  }

  async deletePersona(id: string): Promise<boolean> {
    const result = await db.delete(personas).where(eq(personas.id, id)).returning();
    return result.length > 0;
  }

  // Post methods
  async getPost(id: string): Promise<Post | undefined> {
    const result = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
    return result[0];
  }

  async getAllPosts(status?: string): Promise<Post[]> {
    if (status) {
      return db.select().from(posts).where(eq(posts.status, status)).orderBy(desc(posts.createdAt));
    }
    return db.select().from(posts).orderBy(desc(posts.createdAt));
  }

  async createPost(post: InsertPost): Promise<Post> {
    const result = await db.insert(posts).values(post).returning();
    return result[0];
  }

  async updatePost(id: string, updates: Partial<Post>): Promise<Post | undefined> {
    const result = await db
      .update(posts)
      .set(updates)
      .where(eq(posts.id, id))
      .returning();
    return result[0];
  }

  async deletePost(id: string): Promise<boolean> {
    const result = await db.delete(posts).where(eq(posts.id, id)).returning();
    return result.length > 0;
  }

  // Analytics methods
  async getAnalytics(postId: string): Promise<Analytics | undefined> {
    const result = await db
      .select()
      .from(analytics)
      .where(eq(analytics.postId, postId))
      .limit(1);
    return result[0];
  }

  async getAllAnalytics(): Promise<Analytics[]> {
    return db.select().from(analytics).orderBy(desc(analytics.createdAt));
  }

  async createAnalytics(analyticsData: InsertAnalytics): Promise<Analytics> {
    const result = await db.insert(analytics).values(analyticsData).returning();
    return result[0];
  }

  // Content Ideas methods
  async getRecentIdeas(hoursAgo: number = 24): Promise<ContentIdea[]> {
    const cutoffTime = new Date();
    cutoffTime.setHours(cutoffTime.getHours() - hoursAgo);
    
    return db
      .select()
      .from(contentIdeas)
      .where(gte(contentIdeas.generatedAt, cutoffTime))
      .orderBy(desc(contentIdeas.generatedAt));
  }

  async createIdea(idea: InsertContentIdea): Promise<ContentIdea> {
    const result = await db.insert(contentIdeas).values(idea).returning();
    return result[0];
  }

  async createIdeas(ideas: InsertContentIdea[]): Promise<ContentIdea[]> {
    if (ideas.length === 0) return [];
    const result = await db.insert(contentIdeas).values(ideas).returning();
    return result;
  }

  async markIdeaAsUsed(id: string): Promise<ContentIdea | undefined> {
    const result = await db
      .update(contentIdeas)
      .set({ used: 'true' })
      .where(eq(contentIdeas.id, id))
      .returning();
    return result[0];
  }

  async deleteOldIdeas(hoursAgo: number): Promise<void> {
    const cutoffTime = new Date();
    cutoffTime.setHours(cutoffTime.getHours() - hoursAgo);
    
    await db.delete(contentIdeas).where(gte(contentIdeas.generatedAt, cutoffTime));
  }

  // Resume methods
  async getResumeByUserId(userId: string): Promise<Resume | undefined> {
    const result = await db
      .select()
      .from(resumes)
      .where(eq(resumes.userId, userId))
      .orderBy(desc(resumes.updatedAt))
      .limit(1);
    return result[0];
  }

  async listResumesByUserId(userId: string): Promise<Resume[]> {
    return db
      .select()
      .from(resumes)
      .where(eq(resumes.userId, userId))
      .orderBy(desc(resumes.updatedAt));
  }

  async getResumeById(id: string): Promise<Resume | undefined> {
    const result = await db.select().from(resumes).where(eq(resumes.id, id)).limit(1);
    return result[0];
  }

  async createResume(data: InsertResume): Promise<Resume> {
    const result = await db.insert(resumes).values({ ...data, updatedAt: new Date() }).returning();
    return result[0];
  }

  async deleteResume(id: string): Promise<void> {
    await db.delete(resumes).where(eq(resumes.id, id));
  }

  async upsertResume(userId: string, data: Omit<InsertResume, 'userId'>): Promise<Resume> {
    const existing = await this.getResumeByUserId(userId);
    if (existing) {
      const result = await db
        .update(resumes)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(resumes.id, existing.id))
        .returning();
      return result[0];
    } else {
      const result = await db
        .insert(resumes)
        .values({ userId, ...data, updatedAt: new Date() })
        .returning();
      return result[0];
    }
  }

  async updateResume(id: string, updates: Partial<Resume>): Promise<Resume | undefined> {
    const result = await db
      .update(resumes)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(resumes.id, id))
      .returning();
    return result[0];
  }

  async createTailoredResume(data: InsertTailoredResume): Promise<TailoredResume> {
    const result = await db.insert(tailoredResumes).values(data).returning();
    return result[0];
  }

  async getLatestTailoredResume(resumeId: string): Promise<TailoredResume | undefined> {
    const result = await db
      .select()
      .from(tailoredResumes)
      .where(eq(tailoredResumes.resumeId, resumeId))
      .orderBy(desc(tailoredResumes.createdAt))
      .limit(1);
    return result[0];
  }

  // Profile Score methods
  async createProfileScore(data: InsertProfileScore): Promise<ProfileScore> {
    const result = await db.insert(profileScores).values(data).returning();
    return result[0];
  }

  async listProfileScores(userId: string): Promise<ProfileScore[]> {
    return db
      .select()
      .from(profileScores)
      .where(eq(profileScores.userId, userId))
      .orderBy(desc(profileScores.createdAt))
      .limit(20);
  }

  async listOutreachCampaigns(userId: string): Promise<OutreachCampaign[]> {
    return db
      .select()
      .from(outreachCampaigns)
      .where(eq(outreachCampaigns.userId, userId))
      .orderBy(desc(outreachCampaigns.updatedAt));
  }

  async getOutreachCampaign(id: string): Promise<OutreachCampaign | undefined> {
    const result = await db.select().from(outreachCampaigns).where(eq(outreachCampaigns.id, id)).limit(1);
    return result[0];
  }

  async createOutreachCampaign(data: InsertOutreachCampaign): Promise<OutreachCampaign> {
    const result = await db.insert(outreachCampaigns).values(data).returning();
    return result[0];
  }

  async updateOutreachCampaign(id: string, updates: Partial<OutreachCampaign>): Promise<OutreachCampaign | undefined> {
    const result = await db
      .update(outreachCampaigns)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(outreachCampaigns.id, id))
      .returning();
    return result[0];
  }

  async deleteOutreachCampaign(id: string): Promise<boolean> {
    const result = await db.delete(outreachCampaigns).where(eq(outreachCampaigns.id, id)).returning();
    return result.length > 0;
  }

  async listOutreachContacts(campaignId: string): Promise<OutreachContact[]> {
    return db
      .select()
      .from(outreachContacts)
      .where(eq(outreachContacts.campaignId, campaignId))
      .orderBy(desc(outreachContacts.priorityScore), desc(outreachContacts.createdAt));
  }

  async createOutreachContacts(data: InsertOutreachContact[]): Promise<OutreachContact[]> {
    if (!data.length) return [];
    return db.insert(outreachContacts).values(data).returning();
  }

  async getOutreachContact(id: string): Promise<OutreachContact | undefined> {
    const result = await db.select().from(outreachContacts).where(eq(outreachContacts.id, id)).limit(1);
    return result[0];
  }

  async updateOutreachContact(id: string, updates: Partial<OutreachContact>): Promise<OutreachContact | undefined> {
    const result = await db
      .update(outreachContacts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(outreachContacts.id, id))
      .returning();
    return result[0];
  }

  async deleteOutreachContact(id: string): Promise<boolean> {
    const result = await db.delete(outreachContacts).where(eq(outreachContacts.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
