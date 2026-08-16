import { randomBytes } from 'crypto';

// Simple in-memory OAuth state storage
// In production, this should use Redis or database with TTL
interface OAuthState {
  state: string;
  createdAt: Date;
  userId?: string;
}

const stateStore = new Map<string, OAuthState>();

// Clean up expired states (older than 10 minutes)
setInterval(() => {
  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
  for (const [key, value] of Array.from(stateStore.entries())) {
    if (value.createdAt < tenMinutesAgo) {
      stateStore.delete(key);
    }
  }
}, 60 * 1000); // Run every minute

export function createOAuthState(userId?: string): string {
  // Use cryptographically secure random bytes for CSRF protection
  const state = randomBytes(32).toString('hex');
  stateStore.set(state, {
    state,
    createdAt: new Date(),
    userId,
  });
  return state;
}

export function verifyOAuthState(state: string): boolean {
  const storedState = stateStore.get(state);
  if (!storedState) return false;
  
  // Check if expired (10 minutes)
  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
  if (storedState.createdAt < tenMinutesAgo) {
    stateStore.delete(state);
    return false;
  }
  
  // Delete after verification (single use)
  stateStore.delete(state);
  return true;
}
