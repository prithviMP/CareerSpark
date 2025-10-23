import axios from 'axios';

interface LinkedInPost {
  text: string;
  timestamp?: string;
  likes?: number;
  comments?: number;
  shares?: number;
}

interface ScraperResponse {
  posts: LinkedInPost[];
  profileName?: string;
  profileHeadline?: string;
}

export async function scrapeLinkedInPosts(profileUrl: string): Promise<ScraperResponse> {
  const rapidApiKey = process.env.RAPIDAPI_KEY;
  
  if (!rapidApiKey) {
    throw new Error('RAPIDAPI_KEY not configured');
  }

  // Extract username from LinkedIn URL
  const username = extractUsername(profileUrl);
  
  if (!username) {
    throw new Error('Invalid LinkedIn profile URL. Expected format: https://www.linkedin.com/in/username/');
  }

  try {
    // Fetch user posts from RapidAPI
    const postsResponse = await axios.get(
      'https://fresh-linkedin-scraper-api.p.rapidapi.com/api/v1/user/posts',
      {
        params: { username },
        headers: {
          'x-rapidapi-key': rapidApiKey,
          'x-rapidapi-host': 'fresh-linkedin-scraper-api.p.rapidapi.com'
        },
        timeout: 30000 // 30 second timeout
      }
    );

    // Also fetch profile data to get name and headline
    const profileResponse = await axios.get(
      'https://fresh-linkedin-scraper-api.p.rapidapi.com/api/v1/user/profile',
      {
        params: { username },
        headers: {
          'x-rapidapi-key': rapidApiKey,
          'x-rapidapi-host': 'fresh-linkedin-scraper-api.p.rapidapi.com'
        },
        timeout: 30000
      }
    );

    const posts = postsResponse.data?.data || [];
    const profile = profileResponse.data?.data || {};

    // Extract and format posts
    const formattedPosts: LinkedInPost[] = posts
      .filter((post: any) => post.text && post.text.trim().length > 50) // Only posts with substantial content
      .map((post: any) => ({
        text: post.text,
        timestamp: post.postedAt,
        likes: post.numLikes || 0,
        comments: post.numComments || 0,
        shares: post.numShares || 0,
      }))
      .sort((a: LinkedInPost, b: LinkedInPost) => {
        // Sort by engagement (likes + comments + shares)
        const engagementA = (a.likes || 0) + (a.comments || 0) + (a.shares || 0);
        const engagementB = (b.likes || 0) + (b.comments || 0) + (b.shares || 0);
        return engagementB - engagementA;
      })
      .slice(0, 10); // Take top 10 most engaging posts

    return {
      posts: formattedPosts,
      profileName: profile.name || profile.fullName,
      profileHeadline: profile.headline,
    };
  } catch (error: any) {
    console.error('LinkedIn scraping error:', error.response?.data || error.message);
    
    if (error.response?.status === 429) {
      throw new Error('RapidAPI rate limit exceeded. Please try again later or upgrade your plan.');
    }
    
    if (error.response?.status === 403) {
      throw new Error('Invalid RapidAPI key or subscription expired.');
    }
    
    throw new Error(`Failed to scrape LinkedIn profile: ${error.message}`);
  }
}

function extractUsername(url: string): string | null {
  // Handle various LinkedIn URL formats:
  // https://www.linkedin.com/in/username/
  // https://linkedin.com/in/username
  // linkedin.com/in/username
  // username (direct input)
  
  const patterns = [
    /linkedin\.com\/in\/([^\/\?]+)/i,
    /^([a-zA-Z0-9-]+)$/  // Direct username
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1].toLowerCase().trim();
    }
  }
  
  return null;
}
