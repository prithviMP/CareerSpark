import { Request, Response } from "express";

const LINKEDIN_CLIENT_ID = process.env.LINKEDIN_CLIENT_ID || '';
const LINKEDIN_CLIENT_SECRET = process.env.LINKEDIN_CLIENT_SECRET || '';
const LINKEDIN_REDIRECT_URI = process.env.REPLIT_DEV_DOMAIN 
  ? `https://${process.env.REPLIT_DEV_DOMAIN}/api/auth/linkedin/callback`
  : 'http://localhost:5000/api/auth/linkedin/callback';

const LINKEDIN_SCOPES = 'openid profile email w_member_social';

// Generate LinkedIn OAuth URL
export function getLinkedInAuthUrl(state: string): string {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: LINKEDIN_CLIENT_ID,
    redirect_uri: LINKEDIN_REDIRECT_URI,
    state: state,
    scope: LINKEDIN_SCOPES,
  });

  return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
}

// Exchange authorization code for access token
export async function exchangeCodeForToken(code: string): Promise<{
  access_token: string;
  expires_in: number;
  refresh_token?: string;
}> {
  const tokenUrl = 'https://www.linkedin.com/oauth/v2/accessToken';
  
  const params = new URLSearchParams({
    grant_type: 'authorization_code',
    code: code,
    redirect_uri: LINKEDIN_REDIRECT_URI,
    client_id: LINKEDIN_CLIENT_ID,
    client_secret: LINKEDIN_CLIENT_SECRET,
  });

  const response = await fetch(tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to exchange code for token: ${error}`);
  }

  return response.json();
}

// Get LinkedIn user profile
export async function getLinkedInProfile(accessToken: string): Promise<{
  sub: string;
  name: string;
  email: string;
  picture?: string;
  headline?: string;
}> {
  // Get basic profile from userinfo
  const userinfoResponse = await fetch('https://api.linkedin.com/v2/userinfo', {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  if (!userinfoResponse.ok) {
    const error = await userinfoResponse.text();
    throw new Error(`Failed to get LinkedIn userinfo: ${error}`);
  }

  const userinfo = await userinfoResponse.json();

  // Get detailed profile with headline using projection
  const profileResponse = await fetch('https://api.linkedin.com/v2/me?projection=(localizedHeadline)', {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'LinkedIn-Version': '202405',
    },
  });

  let headline = undefined;
  if (profileResponse.ok) {
    const profile = await profileResponse.json();
    // LinkedIn returns localizedHeadline as a string
    headline = profile.localizedHeadline;
  }

  return {
    ...userinfo,
    headline,
  };
}

// Refresh access token (LinkedIn tokens expire in 60 days)
export async function refreshLinkedInToken(refreshToken: string): Promise<{
  access_token: string;
  expires_in: number;
  refresh_token?: string;
}> {
  const tokenUrl = 'https://www.linkedin.com/oauth/v2/accessToken';
  
  const params = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
    client_id: LINKEDIN_CLIENT_ID,
    client_secret: LINKEDIN_CLIENT_SECRET,
  });

  const response = await fetch(tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to refresh token: ${error}`);
  }

  return response.json();
}

// Check if token needs refresh (refresh 7 days before expiry)
export function shouldRefreshToken(tokenExpiry: Date | null): boolean {
  if (!tokenExpiry) return true;
  
  const now = new Date();
  const expiryDate = new Date(tokenExpiry);
  const daysUntilExpiry = (expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  
  return daysUntilExpiry < 7;
}
