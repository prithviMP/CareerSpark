import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPersonaSchema, insertPostSchema } from "@shared/schema";
import { analyzePersonaStyle, generatePersonaContent, generateQuickIdea, generateContentIdeas } from "./mastra";
import { 
  getLinkedInAuthUrl, 
  exchangeCodeForToken, 
  getLinkedInProfile,
  refreshLinkedInToken,
  shouldRefreshToken 
} from "./linkedin/oauth";
import { publishToLinkedIn, getLinkedInMemberUrn } from "./linkedin/posting";
import { createOAuthState, verifyOAuthState } from "./linkedin/oauth-state";
import { scrapeLinkedInPosts } from "./services/linkedin-scraper";
import { registerResumeRoutes } from "./resume-routes";
import { registerWarmPathRoutes } from "./warm-path-routes";

export async function registerRoutes(app: Express): Promise<Server> {
  // Resume Builder routes
  registerResumeRoutes(app);
  registerWarmPathRoutes(app);
  // LinkedIn OAuth Routes (Secure with state verification)
  app.get("/api/auth/linkedin", async (req, res) => {
    try {
      // Create server-side OAuth state
      const state = createOAuthState();
      const authUrl = getLinkedInAuthUrl(state);
      res.json({ authUrl, state });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/auth/linkedin/callback", async (req, res) => {
    try {
      const { code, state } = req.body;

      if (!code || !state) {
        return res.status(400).json({ error: 'Missing authorization code or state' });
      }

      // Verify OAuth state (CSRF protection)
      if (!verifyOAuthState(state)) {
        return res.status(400).json({ error: 'Invalid or expired OAuth state' });
      }

      // Exchange code for access token
      const tokenData = await exchangeCodeForToken(code as string);
      
      // Get LinkedIn profile
      const profile = await getLinkedInProfile(tokenData.access_token);

      // Calculate token expiry (60 days from now)
      const tokenExpiry = new Date();
      tokenExpiry.setDate(tokenExpiry.getDate() + 60);

      // For now, store in a mock user (we'll integrate with proper auth later)
      // Create or update user with LinkedIn data
      let user = await storage.getUserByUsername('demo_user');
      if (!user) {
        user = await storage.createUser({
          username: 'demo_user',
          password: 'demo', // This is temporary until proper auth is implemented
        });
      }

      await storage.updateUser(user.id, {
        linkedinId: profile.sub,
        linkedinName: profile.name,
        linkedinEmail: profile.email,
        linkedinPicture: profile.picture || null,
        linkedinHeadline: profile.headline || null,
        linkedinAccessToken: tokenData.access_token,
        linkedinRefreshToken: tokenData.refresh_token || null,
        linkedinTokenExpiry: tokenExpiry,
        linkedinConnected: 'true',
      });

      res.json({ 
        success: true,
        profile: {
          name: profile.name,
          email: profile.email,
          picture: profile.picture,
          headline: profile.headline,
        }
      });
    } catch (error: any) {
      console.error('LinkedIn OAuth error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/auth/linkedin/disconnect", async (req, res) => {
    try {
      const user = await storage.getUserByUsername('demo_user');
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      await storage.updateUser(user.id, {
        linkedinAccessToken: null,
        linkedinRefreshToken: null,
        linkedinTokenExpiry: null,
        linkedinConnected: 'false',
      });

      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/auth/linkedin/status", async (req, res) => {
    try {
      const user = await storage.getUserByUsername('demo_user');
      if (!user) {
        return res.json({ connected: false });
      }

      const connected = user.linkedinConnected === 'true';
      
      // Check if token needs refresh
      if (connected && shouldRefreshToken(user.linkedinTokenExpiry)) {
        if (user.linkedinRefreshToken) {
          try {
            const newTokenData = await refreshLinkedInToken(user.linkedinRefreshToken);
            const newExpiry = new Date();
            newExpiry.setDate(newExpiry.getDate() + 60);
            
            await storage.updateUser(user.id, {
              linkedinAccessToken: newTokenData.access_token,
              linkedinRefreshToken: newTokenData.refresh_token || user.linkedinRefreshToken,
              linkedinTokenExpiry: newExpiry,
            });
          } catch (error) {
            console.error('Token refresh failed:', error);
            // Clear all LinkedIn tokens on refresh failure
            await storage.updateUser(user.id, {
              linkedinConnected: 'false',
              linkedinAccessToken: null,
              linkedinRefreshToken: null,
              linkedinTokenExpiry: null,
            });
            return res.json({ connected: false, needsReconnect: true });
          }
        } else {
          // No refresh token available, clear tokens and require reconnect
          await storage.updateUser(user.id, {
            linkedinConnected: 'false',
            linkedinAccessToken: null,
            linkedinTokenExpiry: null,
          });
          return res.json({ connected: false, needsReconnect: true });
        }
      }

      res.json({ 
        connected,
        needsReconnect: false 
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/user/profile", async (req, res) => {
    try {
      const user = await storage.getUserByUsername('demo_user');
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({
        name: user.linkedinName || 'Your Name',
        headline: user.linkedinHeadline || 'Professional Title',
        picture: user.linkedinPicture || null,
        email: user.linkedinEmail || null,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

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

  // LinkedIn Profile Scraping
  app.post("/api/scrape-linkedin", async (req, res) => {
    try {
      const { profileUrl } = req.body;

      if (!profileUrl) {
        return res.status(400).json({ error: "profileUrl is required" });
      }

      const scraperResponse = await scrapeLinkedInPosts(profileUrl);

      if (!scraperResponse.posts || scraperResponse.posts.length === 0) {
        return res.status(404).json({ 
          error: "No posts found for this profile. The profile may be private or have no public posts." 
        });
      }

      // Extract just the text from posts
      const posts = scraperResponse.posts.map(post => post.text);

      res.json({
        posts,
        profileName: scraperResponse.profileName,
        profileHeadline: scraperResponse.profileHeadline,
        totalPosts: posts.length
      });
    } catch (error: any) {
      console.error('Scraping error:', error);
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

  app.post("/api/personas/:id/retry", async (req, res) => {
    try {
      const persona = await storage.getPersona(req.params.id);
      if (!persona) {
        return res.status(404).json({ error: "Persona not found" });
      }
      if (persona.status === 'analyzing') {
        return res.status(400).json({ error: "Persona is already being analyzed" });
      }

      // Reset to analyzing
      await storage.updatePersona(persona.id, { status: 'analyzing', writingStyle: null });

      // Re-run analysis in background
      (async () => {
        try {
          const samplePosts = Array.isArray(persona.samplePosts) ? persona.samplePosts as string[] : [];
          const styleAnalysis = await analyzePersonaStyle(samplePosts);
          let writingStyle;
          try {
            writingStyle = JSON.parse(styleAnalysis);
          } catch {
            writingStyle = { description: styleAnalysis };
          }
          await storage.updatePersona(persona.id, { writingStyle, status: 'ready' });
        } catch (error) {
          console.error('Style analysis retry failed:', error);
          await storage.updatePersona(persona.id, { status: 'failed' });
        }
      })();

      res.json({ message: "Retry started", id: persona.id });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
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

  // Quick Idea Generator - Generate posts across all personas
  app.post("/api/generate-quick", async (req, res) => {
    try {
      const { idea } = req.body;

      if (!idea) {
        return res.status(400).json({ error: "idea is required" });
      }

      // Get all ready personas
      const allPersonas = await storage.getAllPersonas();
      const readyPersonas = allPersonas.filter(p => p.status === 'ready');

      if (readyPersonas.length === 0) {
        return res.status(400).json({ error: "No ready personas found. Create and analyze personas first." });
      }

      // Generate posts using Mastra AI workflow
      const posts = await generateQuickIdea(
        idea,
        readyPersonas.map(p => ({
          id: p.id,
          name: p.name,
          writingStyle: p.writingStyle,
        }))
      );

      res.json({ posts });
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
      const post = await storage.getPost(req.params.id);
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }

      const { scheduledFor } = req.body;

      // Get user with LinkedIn credentials
      const user = await storage.getUserByUsername('demo_user');
      
      if (!user || user.linkedinConnected !== 'true' || !user.linkedinAccessToken) {
        return res.status(400).json({ 
          error: "LinkedIn not connected. Please connect your LinkedIn account first.",
          needsLinkedInAuth: true
        });
      }

      // If scheduledFor is provided, schedule the post
      if (scheduledFor) {
        const scheduledDate = new Date(scheduledFor);
        
        // Validate that scheduled time is in the future
        if (scheduledDate <= new Date()) {
          return res.status(400).json({ 
            error: "Scheduled time must be in the future" 
          });
        }

        const updated = await storage.updatePost(req.params.id, {
          scheduledFor: scheduledDate,
          status: 'scheduled',
        });

        return res.json(updated);
      }

      // Otherwise, publish immediately
      // Check if token needs refresh
      if (shouldRefreshToken(user.linkedinTokenExpiry)) {
        if (user.linkedinRefreshToken) {
          try {
            const newTokenData = await refreshLinkedInToken(user.linkedinRefreshToken);
            const newExpiry = new Date();
            newExpiry.setDate(newExpiry.getDate() + 60);
            
            await storage.updateUser(user.id, {
              linkedinAccessToken: newTokenData.access_token,
              linkedinRefreshToken: newTokenData.refresh_token || user.linkedinRefreshToken,
              linkedinTokenExpiry: newExpiry,
            });
            
            // Use new token
            user.linkedinAccessToken = newTokenData.access_token;
          } catch (error) {
            return res.status(401).json({ 
              error: "LinkedIn token expired. Please reconnect your account.",
              needsLinkedInAuth: true
            });
          }
        } else {
          return res.status(401).json({ 
            error: "LinkedIn token expired. Please reconnect your account.",
            needsLinkedInAuth: true
          });
        }
      }

      // Get member URN
      const memberUrn = await getLinkedInMemberUrn(user.linkedinAccessToken);

      // Publish to LinkedIn
      const publishResult = await publishToLinkedIn(user.linkedinAccessToken, {
        author: memberUrn,
        commentary: post.content,
      });

      if (!publishResult.success) {
        return res.status(500).json({ error: publishResult.error });
      }

      // Update post status
      const updated = await storage.updatePost(req.params.id, {
        status: 'published',
        publishedAt: new Date(),
        linkedinPostId: publishResult.id,
      });

      // Create initial analytics (LinkedIn API doesn't provide immediate metrics)
      await storage.createAnalytics({
        postId: updated!.id,
        views: 0,
        likes: 0,
        comments: 0,
        shares: 0,
        engagementRate: 0,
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

  // Content Ideas API
  app.get("/api/ideas", async (_req, res) => {
    try {
      // Check if we have recent ideas (last 24 hours)
      let ideas = await storage.getRecentIdeas(24);

      // If no recent ideas, generate new ones
      if (ideas.length === 0) {
        const personas = await storage.getAllPersonas();
        const readyPersonas = personas.filter(p => p.status === 'ready');

        if (readyPersonas.length === 0) {
          return res.json({ ideas: [], message: 'No ready personas found' });
        }

        // Get past topics to avoid repetition
        const allPosts = await storage.getAllPosts();
        const pastTopics = allPosts.map(p => p.topic);

        // Generate new ideas using AI
        const generatedIdeas = await generateContentIdeas(
          readyPersonas.map(p => ({
            id: p.id,
            name: p.name,
            writingStyle: p.writingStyle
          })),
          pastTopics
        );

        // Find matching persona IDs for ideas
        const ideasWithPersonaIds = generatedIdeas.map((idea: any) => {
          const targetPersona = idea.targetPersonaName
            ? readyPersonas.find(p => p.name === idea.targetPersonaName)
            : null;

          return {
            ideaText: idea.ideaText,
            category: idea.category,
            reasoning: idea.reasoning || '',
            targetPersonaId: targetPersona?.id || null,
            used: 'false',
          };
        });

        // Save to database
        ideas = await storage.createIdeas(ideasWithPersonaIds);
      }

      res.json({ ideas });
    } catch (error: any) {
      console.error('Error fetching/generating ideas:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/ideas/generate", async (_req, res) => {
    try {
      const personas = await storage.getAllPersonas();
      const readyPersonas = personas.filter(p => p.status === 'ready');

      if (readyPersonas.length === 0) {
        return res.status(400).json({ error: 'No ready personas found. Create personas first.' });
      }

      // Get past topics to avoid repetition
      const allPosts = await storage.getAllPosts();
      const pastTopics = allPosts.map(p => p.topic);

      // Generate new ideas using AI
      const generatedIdeas = await generateContentIdeas(
        readyPersonas.map(p => ({
          id: p.id,
          name: p.name,
          writingStyle: p.writingStyle
        })),
        pastTopics
      );

      // Find matching persona IDs for ideas
      const ideasWithPersonaIds = generatedIdeas.map((idea: any) => {
        const targetPersona = idea.targetPersonaName
          ? readyPersonas.find(p => p.name === idea.targetPersonaName)
          : null;

        return {
          ideaText: idea.ideaText,
          category: idea.category,
          reasoning: idea.reasoning || '',
          targetPersonaId: targetPersona?.id || null,
          used: 'false',
        };
      });

      // Save to database
      const ideas = await storage.createIdeas(ideasWithPersonaIds);

      res.json({ ideas, count: ideas.length });
    } catch (error: any) {
      console.error('Error generating ideas:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/ideas/refresh", async (_req, res) => {
    try {
      // Delete old ideas (older than 24 hours)
      await storage.deleteOldIdeas(24);

      // Generate fresh ideas
      const personas = await storage.getAllPersonas();
      const readyPersonas = personas.filter(p => p.status === 'ready');

      if (readyPersonas.length === 0) {
        return res.status(400).json({ error: 'No ready personas found. Create personas first.' });
      }

      // Get past topics to avoid repetition
      const allPosts = await storage.getAllPosts();
      const pastTopics = allPosts.map(p => p.topic);

      // Generate new ideas using AI
      const generatedIdeas = await generateContentIdeas(
        readyPersonas.map(p => ({
          id: p.id,
          name: p.name,
          writingStyle: p.writingStyle
        })),
        pastTopics
      );

      // Find matching persona IDs for ideas
      const ideasWithPersonaIds = generatedIdeas.map((idea: any) => {
        const targetPersona = idea.targetPersonaName
          ? readyPersonas.find(p => p.name === idea.targetPersonaName)
          : null;

        return {
          ideaText: idea.ideaText,
          category: idea.category,
          reasoning: idea.reasoning || '',
          targetPersonaId: targetPersona?.id || null,
          used: 'false',
        };
      });

      // Save to database
      const ideas = await storage.createIdeas(ideasWithPersonaIds);

      res.json({ ideas, count: ideas.length, message: 'Ideas refreshed successfully' });
    } catch (error: any) {
      console.error('Error refreshing ideas:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/ideas/:id/use", async (req, res) => {
    try {
      const idea = await storage.markIdeaAsUsed(req.params.id);
      if (!idea) {
        return res.status(404).json({ error: 'Idea not found' });
      }
      res.json(idea);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
