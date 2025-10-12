// LinkedIn Posts API service
export interface LinkedInPostData {
  author: string; // URN of the member (e.g., urn:li:person:ABC123)
  commentary: string; // Post text content
}

export interface LinkedInPostResponse {
  id: string; // LinkedIn post URN
  success: boolean;
  error?: string;
}

// Publish post to LinkedIn
export async function publishToLinkedIn(
  accessToken: string,
  postData: LinkedInPostData
): Promise<LinkedInPostResponse> {
  try {
    const response = await fetch('https://api.linkedin.com/rest/posts', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'X-Restli-Protocol-Version': '2.0.0',
        'LinkedIn-Version': '202509',
      },
      body: JSON.stringify({
        author: postData.author,
        commentary: postData.commentary,
        visibility: 'PUBLIC',
        distribution: {
          feedDistribution: 'MAIN_FEED',
          targetEntities: [],
          thirdPartyDistributionChannels: [],
        },
        lifecycleState: 'PUBLISHED',
        isReshareDisabledByAuthor: false,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return {
        id: '',
        success: false,
        error: `LinkedIn API error: ${error}`,
      };
    }

    // LinkedIn returns the post URN in the x-restli-id header
    const postUrn = response.headers.get('x-restli-id') || '';

    return {
      id: postUrn,
      success: true,
    };
  } catch (error: any) {
    return {
      id: '',
      success: false,
      error: error.message || 'Failed to publish to LinkedIn',
    };
  }
}

// Get LinkedIn member URN from profile
export async function getLinkedInMemberUrn(accessToken: string): Promise<string> {
  const response = await fetch('https://api.linkedin.com/v2/userinfo', {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to get LinkedIn member URN');
  }

  const profile = await response.json();
  // The 'sub' field contains the member ID
  return `urn:li:person:${profile.sub}`;
}
