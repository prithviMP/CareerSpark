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
  users,
  personas,
  posts,
  analytics,
  contentIdeas,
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
}

export const storage = new DatabaseStorage();
