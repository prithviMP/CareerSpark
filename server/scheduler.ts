import { storage } from "./storage";
import { publishToLinkedIn } from "./linkedin/posting";
import { refreshLinkedInToken, shouldRefreshToken } from "./linkedin/oauth";
import { generateContentIdeas } from "./mastra";

// Simple in-memory job scheduler
// In production, use a robust solution like Bull, Agenda, or node-cron with Redis

let schedulerInterval: NodeJS.Timeout | null = null;
let ideasSchedulerInterval: NodeJS.Timeout | null = null;
let lastIdeasRefresh: Date | null = null;

export async function checkScheduledPosts() {
  try {
    const now = new Date();
    
    // Get all scheduled posts that are due (scheduledFor <= now)
    const allPosts = await storage.getAllPosts();
    const scheduledPosts = allPosts.filter(
      post => post.status === 'scheduled' && 
              post.scheduledFor && 
              new Date(post.scheduledFor) <= now
    );

    if (scheduledPosts.length === 0) {
      return;
    }

    console.log(`Found ${scheduledPosts.length} scheduled posts ready to publish`);

    // Process each scheduled post
    for (const post of scheduledPosts) {
      try {
        // Get demo user (in production, this would be the post owner)
        let user = await storage.getUserByUsername('demo_user');
        if (!user) {
          console.error(`User not found for post ${post.id}`);
          await storage.updatePost(post.id, {
            status: 'failed',
          });
          continue;
        }

        // Check LinkedIn connection
        if (user.linkedinConnected !== 'true' || !user.linkedinAccessToken) {
          console.error(`LinkedIn not connected for post ${post.id}`);
          await storage.updatePost(post.id, {
            status: 'failed',
          });
          continue;
        }

        // Attempt token refresh if needed
        if (shouldRefreshToken(user.linkedinTokenExpiry)) {
          if (user.linkedinRefreshToken) {
            try {
              console.log(`Refreshing LinkedIn token for post ${post.id}`);
              const newTokenData = await refreshLinkedInToken(user.linkedinRefreshToken);
              const newExpiry = new Date();
              newExpiry.setDate(newExpiry.getDate() + 60);
              
              await storage.updateUser(user.id, {
                linkedinAccessToken: newTokenData.access_token,
                linkedinRefreshToken: newTokenData.refresh_token || user.linkedinRefreshToken,
                linkedinTokenExpiry: newExpiry,
              });
              
              // Update user object with new token
              user.linkedinAccessToken = newTokenData.access_token;
            } catch (refreshError) {
              console.error(`Token refresh failed for post ${post.id}:`, refreshError);
              // Clear stale tokens
              await storage.updateUser(user.id, {
                linkedinConnected: 'false',
                linkedinAccessToken: null,
                linkedinRefreshToken: null,
                linkedinTokenExpiry: null,
              });
              await storage.updatePost(post.id, {
                status: 'failed',
              });
              continue;
            }
          } else {
            console.error(`No refresh token available for post ${post.id}`);
            await storage.updatePost(post.id, {
              status: 'failed',
            });
            continue;
          }
        }

        // Publish to LinkedIn
        const memberUrn = `urn:li:person:${user.linkedinId}`;
        const result = await publishToLinkedIn(
          user.linkedinAccessToken!,
          {
            author: memberUrn,
            commentary: post.content,
          }
        );

        // Update post status
        await storage.updatePost(post.id, {
          status: 'published',
          publishedAt: new Date(),
          linkedinPostId: result.id,
        });

        console.log(`Successfully published post ${post.id} to LinkedIn`);
      } catch (error: any) {
        console.error(`Failed to publish scheduled post ${post.id}:`, error);
        await storage.updatePost(post.id, {
          status: 'failed',
        });
      }
    }
  } catch (error) {
    console.error('Error checking scheduled posts:', error);
  }
}

export function startScheduler() {
  if (schedulerInterval) {
    console.log('Scheduler already running');
    return;
  }

  console.log('Starting post scheduler...');
  
  // Check for scheduled posts every minute
  schedulerInterval = setInterval(checkScheduledPosts, 60 * 1000);
  
  // Run immediately on start
  checkScheduledPosts();
}

export function stopScheduler() {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
    console.log('Post scheduler stopped');
  }
  if (ideasSchedulerInterval) {
    clearInterval(ideasSchedulerInterval);
    ideasSchedulerInterval = null;
    console.log('Ideas scheduler stopped');
  }
}

// Daily content ideas refresh
export async function checkAndRefreshIdeas() {
  try {
    const now = new Date();
    
    // Check if we need to refresh ideas (once per day)
    if (lastIdeasRefresh) {
      const hoursSinceLastRefresh = (now.getTime() - lastIdeasRefresh.getTime()) / (1000 * 60 * 60);
      if (hoursSinceLastRefresh < 24) {
        return; // Not time to refresh yet
      }
    }

    console.log('Checking if content ideas need daily refresh...');

    // Check if we have recent ideas (last 24 hours)
    const recentIdeas = await storage.getRecentIdeas(24);
    
    // If no recent ideas, or it's been 24+ hours, generate fresh ones
    if (recentIdeas.length === 0 || !lastIdeasRefresh) {
      console.log('Generating daily content ideas...');
      
      const personas = await storage.getAllPersonas();
      const readyPersonas = personas.filter(p => p.status === 'ready');

      if (readyPersonas.length === 0) {
        console.log('No ready personas found, skipping ideas generation');
        return;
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

      // Delete old ideas first
      await storage.deleteOldIdeas(24);

      // Save new ideas to database
      const savedIdeas = await storage.createIdeas(ideasWithPersonaIds);
      
      lastIdeasRefresh = now;
      console.log(`Successfully generated ${savedIdeas.length} fresh content ideas`);
    }
  } catch (error) {
    console.error('Error refreshing content ideas:', error);
  }
}

export function startIdeasScheduler() {
  if (ideasSchedulerInterval) {
    console.log('Ideas scheduler already running');
    return;
  }

  console.log('Starting daily content ideas scheduler...');
  
  // Check for ideas refresh every hour (but only refresh every 24 hours)
  ideasSchedulerInterval = setInterval(checkAndRefreshIdeas, 60 * 60 * 1000);
  
  // Delay first run by 3 minutes to avoid hammering the free AI API on every restart
  setTimeout(checkAndRefreshIdeas, 3 * 60 * 1000);
}
