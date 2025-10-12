import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPersonaSchema, insertPostSchema } from "@shared/schema";
import { analyzePersonaStyle, generatePersonaContent } from "./mastra";

export async function registerRoutes(app: Express): Promise<Server> {
  // Personas API
  app.get("/api/personas", async (_req, res) => {
    try {
      const allPersonas = await storage.getAllPersonas();
      res.json(allPersonas);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/personas/:id", async (req, res) => {
    try {
      const persona = await storage.getPersona(req.params.id);
      if (!persona) {
        return res.status(404).json({ error: "Persona not found" });
      }
      res.json(persona);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/personas/manual", async (req, res) => {
    try {
      // Validate input
      const validatedData = insertPersonaSchema.parse(req.body);
      
      // Create persona with 'analyzing' status
      const persona = await storage.createPersona({
        ...validatedData,
        status: 'analyzing',
        writingStyle: null,
      });

      // Analyze style with Mastra AI in background (async)
      (async () => {
        try {
          const styleAnalysis = await analyzePersonaStyle(validatedData.samplePosts as string[]);
          
          // Parse the style analysis
          let writingStyle;
          try {
            writingStyle = JSON.parse(styleAnalysis);
          } catch {
            // If not valid JSON, store as string description
            writingStyle = { description: styleAnalysis };
          }

          // Update persona with analysis results
          await storage.updatePersona(persona.id, {
            writingStyle,
            status: 'ready',
          });
        } catch (error) {
          console.error('Style analysis failed:', error);
          await storage.updatePersona(persona.id, {
            status: 'failed',
          });
        }
      })();

      res.json(persona);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/personas/:id", async (req, res) => {
    try {
      const deleted = await storage.deletePersona(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Persona not found" });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Content Generation API
  app.post("/api/generate", async (req, res) => {
    try {
      const { personaId, topic } = req.body;

      if (!personaId || !topic) {
        return res.status(400).json({ error: "personaId and topic are required" });
      }

      // Get persona
      const persona = await storage.getPersona(personaId);
      if (!persona) {
        return res.status(404).json({ error: "Persona not found" });
      }

      if (persona.status !== 'ready') {
        return res.status(400).json({ error: "Persona is not ready. Status: " + persona.status });
      }

      // Generate content with Mastra
      const variations = await generatePersonaContent(
        topic,
        persona.writingStyle,
        3
      );

      res.json({ variations });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Posts API
  app.get("/api/posts", async (req, res) => {
    try {
      const { status } = req.query;
      const allPosts = await storage.getAllPosts(status as string);
      res.json(allPosts);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/posts/:id", async (req, res) => {
    try {
      const post = await storage.getPost(req.params.id);
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
      res.json(post);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/posts", async (req, res) => {
    try {
      const validatedData = insertPostSchema.parse(req.body);
      const post = await storage.createPost(validatedData);
      res.json(post);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put("/api/posts/:id", async (req, res) => {
    try {
      const updated = await storage.updatePost(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Post not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/posts/:id/schedule", async (req, res) => {
    try {
      const { scheduledFor } = req.body;
      const updated = await storage.updatePost(req.params.id, {
        scheduledFor: new Date(scheduledFor),
        status: 'scheduled',
      });
      if (!updated) {
        return res.status(404).json({ error: "Post not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/posts/:id/publish", async (req, res) => {
    try {
      // Mock publishing for now
      const updated = await storage.updatePost(req.params.id, {
        status: 'published',
        publishedAt: new Date(),
      });
      if (!updated) {
        return res.status(404).json({ error: "Post not found" });
      }

      // Create mock analytics
      await storage.createAnalytics({
        postId: updated.id,
        views: Math.floor(Math.random() * 1000),
        likes: Math.floor(Math.random() * 100),
        comments: Math.floor(Math.random() * 50),
        shares: Math.floor(Math.random() * 20),
        engagementRate: Math.floor(Math.random() * 10 * 100), // stored as percentage * 100
      });

      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/posts/:id", async (req, res) => {
    try {
      const deleted = await storage.deletePost(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Post not found" });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Analytics API
  app.get("/api/analytics", async (_req, res) => {
    try {
      const allAnalytics = await storage.getAllAnalytics();
      
      // Calculate totals
      const totals = allAnalytics.reduce(
        (acc, curr) => ({
          views: acc.views + curr.views,
          likes: acc.likes + curr.likes,
          comments: acc.comments + curr.comments,
          shares: acc.shares + curr.shares,
        }),
        { views: 0, likes: 0, comments: 0, shares: 0 }
      );

      const avgEngagement = allAnalytics.length > 0
        ? allAnalytics.reduce((sum, a) => sum + a.engagementRate, 0) / allAnalytics.length / 100
        : 0;

      res.json({
        totals,
        avgEngagement: avgEngagement.toFixed(1),
        postCount: allAnalytics.length,
        analytics: allAnalytics,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/analytics/:postId", async (req, res) => {
    try {
      const analyticsData = await storage.getAnalytics(req.params.postId);
      if (!analyticsData) {
        return res.status(404).json({ error: "Analytics not found" });
      }
      res.json(analyticsData);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
