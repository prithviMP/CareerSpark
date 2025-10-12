import { storage } from "./storage";
import { publishToLinkedIn } from "./linkedin/posting";
import { refreshLinkedInToken, shouldRefreshToken } from "./linkedin/oauth";

// Simple in-memory job scheduler
// In production, use a robust solution like Bull, Agenda, or node-cron with Redis

let schedulerInterval: NodeJS.Timeout | null = null;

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
    console.log('Scheduler stopped');
  }
}
