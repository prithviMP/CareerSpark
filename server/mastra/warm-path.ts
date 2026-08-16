import { aiGenerate, stripMarkdown } from "./index";
import type { OutreachCampaign, OutreachContact } from "@shared/schema";

const JSON_RULES = "Return JSON only. Do not use markdown fences or commentary.";

function extractJson<T>(text: string, fallback: T): T {
  try {
    const match = text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    return JSON.parse(match?.[1] || text);
  } catch {
    return fallback;
  }
}

async function generateJson<T>(system: string, prompt: string, fallback: T): Promise<T> {
  try {
    return extractJson(await aiGenerate(system, prompt), fallback);
  } catch {
    return fallback;
  }
}

export interface WarmUserContext {
  name?: string | null;
  headline?: string | null;
  resumeSummary?: string | null;
  skills?: string[];
  experience?: string[];
}

export async function planWarmPathStrategy(campaign: OutreachCampaign, userContext: WarmUserContext) {
  const fallback = {
    priorityCategories: [{ category: "hiring_manager", why: "They can assess role fit directly." }, { category: "alumni", why: "Shared institutions can provide an honest starting point when applicable." }],
    discoverySuggestions: ["Search LinkedIn manually for the target role and company.", "Check alumni and professional communities you genuinely belong to.", "Review your own past colleagues and collaborators."],
    talkingPoints: [userContext.headline || "Your current professional focus", ...(userContext.skills || []).slice(0, 3)],
    weeklyCadence: `Send no more than ${campaign.dailyCap} thoughtful invitations per day, with time to personalize and follow up.`,
    inboundContentThemes: ["A practical lesson from your recent work", "A short framework relevant to the target role", "An honest career transition or learning story"],
  };
  const prompt = `Campaign: ${JSON.stringify(campaign)}\nUser context: ${JSON.stringify(userContext)}\nCreate an ethical warm-path strategy. Suggest only ways the user can find people themselves; do not scrape or automate LinkedIn. Include priorityCategories, discoverySuggestions, talkingPoints, weeklyCadence, inboundContentThemes. ${JSON_RULES}`;
  return generateJson("You are a career networking strategist. Never suggest automation, scraping, bulk search enumeration, or sending LinkedIn messages. Keep suggestions honest and grounded in supplied user facts.", prompt, fallback);
}

export async function prioritizeContacts(campaign: OutreachCampaign, contacts: OutreachContact[]) {
  const fallback = contacts.map((contact) => ({
    id: contact.id, roleCategory: contact.roleCategory || "unknown", priorityScore: 0,
    priorityReason: "Insufficient supplied facts to establish a strong priority.",
    relationshipBasis: contact.relationshipBasis || null,
  }));
  const prompt = `Campaign: ${JSON.stringify({ targetCompany: campaign.targetCompany, targetRole: campaign.targetRole, location: campaign.location })}\nContacts: ${JSON.stringify(contacts)}\nReturn one result per contact with id, roleCategory, priorityScore (0-100), priorityReason, relationshipBasis. Never invent facts; use low scores when details are missing. ${JSON_RULES}`;
  return generateJson("You prioritize user-supplied networking contacts conservatively. Do not infer relationships or facts not present in the contact data.", prompt, fallback);
}

export async function draftWarmOutreach(campaign: OutreachCampaign, contact: OutreachContact, userContext: WarmUserContext) {
  const fallback = {
    note: `Hi ${contact.name}, I'd value connecting regarding ${campaign.targetRole}.`,
    message: `Hi ${contact.name}, I’m exploring ${campaign.targetRole} opportunities at ${campaign.targetCompany}. I’d be glad to learn from your perspective if you’re open to connecting.`,
  };
  const prompt = `Campaign: ${JSON.stringify(campaign)}\nContact: ${JSON.stringify(contact)}\nUser facts: ${JSON.stringify(userContext)}\nDraft {note,message}. Note must be plain text and <=300 characters. Ground every claim only in supplied facts. Do not invent shared history, meetings, mutual friends, or experience. If no genuine warm basis exists, write a short honest direct introduction. Never hide AI assistance. ${JSON_RULES}`;
  const result = await generateJson("You draft honest, human-reviewed LinkedIn outreach. Never fabricate familiarity or disguise AI assistance.", prompt, fallback);
  return {
    note: stripMarkdown(String(result.note || fallback.note)).slice(0, 300),
    message: stripMarkdown(String(result.message || fallback.message)),
  };
}
