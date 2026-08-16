import {
  type OutreachCampaign,
  type OutreachContact,
  type WarmPathDraft,
  type WarmPathPrioritization,
  type WarmPathStrategy,
} from "@shared/schema";
import { z } from "zod";
import { aiGenerate, stripMarkdown } from "./index";

const JSON_RULES = "Return JSON only. Do not use markdown fences or commentary.";

const strategySchema = z.object({
  priorityCategories: z.array(z.object({
    category: z.string(),
    why: z.string(),
  })),
  discoverySuggestions: z.array(z.string()),
  talkingPoints: z.array(z.string()),
  weeklyCadence: z.string(),
  inboundContentThemes: z.array(z.string()),
  fallbackUsed: z.boolean().optional(),
});

const prioritizationSchema = z.array(z.object({
  id: z.string(),
  roleCategory: z.string(),
  priorityScore: z.number(),
  priorityReason: z.string(),
  relationshipBasis: z.string().nullable(),
}));

const draftSchema = z.object({
  note: z.string(),
  message: z.string(),
  fallbackUsed: z.boolean().optional(),
});

function extractJson(text: string): unknown {
  const match = text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
  return JSON.parse(match?.[1] || text);
}

async function generateJson<T>(
  system: string,
  prompt: string,
  schema: z.ZodType<T>,
  fallback: T,
): Promise<{ value: T; fallbackUsed: boolean }> {
  try {
    const response = await aiGenerate(system, prompt);
    const parsed = extractJson(response);
    const wrapped =
      typeof parsed === "object" &&
      parsed !== null &&
      !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>).results ||
          (parsed as Record<string, unknown>).contacts ||
          parsed
        : parsed;
    const result = schema.safeParse(wrapped);

    if (result.success) {
      return { value: result.data, fallbackUsed: false };
    }

    console.warn("[warm-path] AI response did not match schema:", result.error.message);
  } catch (error) {
    console.warn("[warm-path] AI generation unavailable; using fallback:", error);
  }

  return { value: fallback, fallbackUsed: true };
}

export interface WarmUserContext {
  name?: string | null;
  headline?: string | null;
  resumeSummary?: string | null;
  skills?: string[];
  experience?: string[];
}

export async function planWarmPathStrategy(
  campaign: OutreachCampaign,
  userContext: WarmUserContext,
): Promise<WarmPathStrategy> {
  const fallback: WarmPathStrategy = {
    priorityCategories: [
      {
        category: "hiring_manager",
        why: "They can assess role fit directly.",
      },
      {
        category: "alumni",
        why: "Shared institutions can provide an honest starting point when applicable.",
      },
    ],
    discoverySuggestions: [
      "Search LinkedIn manually for the target role and company.",
      "Check alumni and professional communities you genuinely belong to.",
      "Review your own past colleagues and collaborators.",
    ],
    talkingPoints: [
      userContext.headline || "Your current professional focus",
      ...(userContext.skills || []).slice(0, 3),
    ],
    weeklyCadence: `Send no more than ${campaign.dailyCap} thoughtful invitations per day, with time to personalize and follow up.`,
    inboundContentThemes: [
      "A practical lesson from your recent work",
      "A short framework relevant to the target role",
      "An honest career transition or learning story",
    ],
    fallbackUsed: false,
  };
  const campaignFacts = {
    targetCompany: campaign.targetCompany,
    targetRole: campaign.targetRole,
    location: campaign.location,
    jobDescription: campaign.jobDescription,
    dailyCap: campaign.dailyCap,
  };
  const prompt = `Campaign: ${JSON.stringify(campaignFacts)}
User context: ${JSON.stringify(userContext)}
Create an ethical warm-path strategy. Suggest only ways the user can find people
themselves; do not scrape or automate LinkedIn. Include priorityCategories,
discoverySuggestions, talkingPoints, weeklyCadence, and inboundContentThemes.
${JSON_RULES}`;
  const generated = await generateJson(
    "You are a career networking strategist. Never suggest automation, scraping, "
      + "bulk search enumeration, or sending LinkedIn messages. Keep suggestions "
      + "honest and grounded in supplied user facts.",
    prompt,
    strategySchema,
    fallback,
  );

  return {
    ...generated.value,
    fallbackUsed: generated.fallbackUsed,
  };
}

export async function prioritizeContacts(
  campaign: OutreachCampaign,
  contacts: OutreachContact[],
): Promise<WarmPathPrioritization[]> {
  const fallback: WarmPathPrioritization[] = contacts.map((contact) => ({
    id: contact.id,
    roleCategory: contact.roleCategory || "unknown",
    priorityScore: 0,
    priorityReason: "Insufficient supplied facts to establish a strong priority.",
    relationshipBasis: contact.relationshipBasis || null,
  }));
  const contactFacts = contacts.map((contact) => ({
    id: contact.id,
    name: contact.name,
    headline: contact.headline,
    company: contact.company,
    profileUrl: contact.profileUrl,
    roleCategory: contact.roleCategory,
    relationshipBasis: contact.relationshipBasis,
  }));
  const campaignFacts = {
    targetCompany: campaign.targetCompany,
    targetRole: campaign.targetRole,
    location: campaign.location,
    jobDescription: campaign.jobDescription,
  };
  const prompt = `Campaign: ${JSON.stringify(campaignFacts)}
Contacts: ${JSON.stringify(contactFacts)}
Return one result per contact with id, roleCategory, priorityScore (0-100),
priorityReason, and relationshipBasis. Never invent facts; use low scores when
details are missing. ${JSON_RULES}`;
  const generated = await generateJson(
    "You prioritize user-supplied networking contacts conservatively. Do not infer "
      + "relationships or facts not present in the contact data.",
    prompt,
    prioritizationSchema,
    fallback,
  );

  return generated.value;
}

export async function draftWarmOutreach(
  campaign: OutreachCampaign,
  contact: OutreachContact,
  userContext: WarmUserContext,
): Promise<WarmPathDraft> {
  const fallback: WarmPathDraft = {
    note: `Hi ${contact.name}, I'd value connecting regarding ${campaign.targetRole}.`,
    message:
      `Hi ${contact.name}, I’m exploring ${campaign.targetRole} opportunities at ` +
      `${campaign.targetCompany}. I’d be glad to learn from your perspective if ` +
      "you’re open to connecting.",
    fallbackUsed: false,
  };
  const campaignFacts = {
    targetCompany: campaign.targetCompany,
    targetRole: campaign.targetRole,
    location: campaign.location,
    jobDescription: campaign.jobDescription,
  };
  const contactFacts = {
    name: contact.name,
    headline: contact.headline,
    company: contact.company,
    profileUrl: contact.profileUrl,
    roleCategory: contact.roleCategory,
    relationshipBasis: contact.relationshipBasis,
  };
  const prompt = `Campaign: ${JSON.stringify(campaignFacts)}
Contact: ${JSON.stringify(contactFacts)}
User facts: ${JSON.stringify(userContext)}
Draft {note,message}. Note must be plain text and <=300 characters. Ground every
claim only in supplied facts. Do not invent shared history, meetings, mutual
friends, or experience. If no genuine warm basis exists, write a short honest
direct introduction. Never hide AI assistance. ${JSON_RULES}`;
  const generated = await generateJson(
    "You draft honest, human-reviewed LinkedIn outreach. Never fabricate "
      + "familiarity or disguise AI assistance.",
    prompt,
    draftSchema,
    fallback,
  );

  return {
    note: stripMarkdown(generated.value.note).slice(0, 300),
    message: stripMarkdown(generated.value.message),
    fallbackUsed: generated.fallbackUsed,
  };
}
