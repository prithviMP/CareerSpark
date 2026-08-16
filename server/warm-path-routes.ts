import type { Express } from "express";
import { z } from "zod";
import {
  type OutreachCampaign,
  type OutreachContact,
} from "@shared/schema";
import { getAppUserId } from "./resume-routes";
import { storage } from "./storage";
import {
  draftWarmOutreach,
  planWarmPathStrategy,
  prioritizeContacts,
  type WarmUserContext,
} from "./mastra/warm-path";

const campaignInput = z.object({
  targetCompany: z.string().min(1),
  targetRole: z.string().min(1),
  location: z.string().min(1),
  jobDescription: z.string().nullable().optional(),
  dailyCap: z.number().int().min(1).max(100).default(15),
  status: z.enum(["active", "archived"]).optional(),
});

const contactInput = z.object({
  name: z.string().min(1),
  headline: z.string().nullable().optional(),
  company: z.string().nullable().optional(),
  profileUrl: z.string().url().nullable().optional(),
});

const contactPatch = z.object({
  draftNote: z.string().max(300).nullable().optional(),
  draftMessage: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  status: z.enum([
    "suggested",
    "queued",
    "sent",
    "accepted",
    "replied",
    "declined",
    "skipped",
  ]).optional(),
});

function normalizeProfileUrl(value: string): string | null {
  const trimmed = value
    .trim()
    .replace(/[).]+$/, "")
    .split(/[?#]/, 1)[0]
    .replace(/\/+$/, "");
  const match = trimmed.match(
    /^(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/([\w-]+)$/i,
  );
  if (!match) {
    return null;
  }
  return `https://www.linkedin.com/in/${match[1]}`;
}

function parseContacts(text: string): z.infer<typeof contactInput>[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .flatMap((line) => {
      const urlMatch = line.match(
        /(?:(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[\w-]+\/?)/i,
      );
      const profileUrl = urlMatch ? normalizeProfileUrl(urlMatch[0]) : null;
      const withoutUrl = line
        .replace(urlMatch?.[0] || "", "")
        .replace(/^\s*[-—|,]\s*/, "")
        .replace(/\s*[-—|,]\s*$/, "")
        .trim();
      const parts = withoutUrl
        .split(/\s+[-—|,]\s+/)
        .map((part) => part.trim())
        .filter(Boolean);
      const name = parts[0] || withoutUrl;

      if (!name) {
        return [];
      }

      return [{
        name,
        headline: parts[1] || null,
        company: parts[2] || null,
        profileUrl,
      }];
    });
}

async function userContext(userId: string): Promise<WarmUserContext> {
  const user = await storage.getUser(userId);
  const resume = await storage.getResumeByUserId(userId);
  const parsed = (resume?.parsedData || {}) as {
    summary?: unknown;
    skills?: unknown;
    experience?: unknown;
  };
  const experience = Array.isArray(parsed.experience)
    ? parsed.experience.slice(0, 5).map((role) => {
        const item = role as { title?: string; company?: string };
        return `${item.title || ""} at ${item.company || ""}`;
      })
    : [];

  return {
    name: user?.linkedinName,
    headline: user?.linkedinHeadline,
    resumeSummary:
      typeof parsed.summary === "string"
        ? parsed.summary.slice(0, 800)
        : null,
    skills: Array.isArray(parsed.skills)
      ? parsed.skills.filter((skill): skill is string => typeof skill === "string").slice(0, 10)
      : [],
    experience,
  };
}

async function ownedCampaign(
  id: string,
  userId: string,
): Promise<OutreachCampaign | undefined> {
  const campaign = await storage.getOutreachCampaign(id);
  return campaign?.userId === userId ? campaign : undefined;
}

async function ownedContact(
  id: string,
  userId: string,
): Promise<OutreachContact | undefined> {
  const contact = await storage.getOutreachContact(id);
  if (!contact || !await ownedCampaign(contact.campaignId, userId)) {
    return undefined;
  }
  return contact;
}

export function registerWarmPathRoutes(app: Express) {
  app.get("/api/warm-path/campaigns", async (_req, res) => {
    try {
      const campaigns = await storage.listOutreachCampaigns(await getAppUserId());
      res.json(campaigns);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/warm-path/campaigns", async (req, res) => {
    try {
      const input = campaignInput.parse(req.body);
      const userId = await getAppUserId();
      const campaign = await storage.createOutreachCampaign({
        ...input,
        jobDescription: input.jobDescription || null,
        userId,
        strategy: null,
        status: "active",
      });
      const strategy = await planWarmPathStrategy(
        campaign,
        await userContext(userId),
      );
      const updated = await storage.updateOutreachCampaign(campaign.id, {
        strategy,
      });
      res.status(201).json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/warm-path/campaigns/:id", async (req, res) => {
    try {
      const campaign = await ownedCampaign(
        req.params.id,
        await getAppUserId(),
      );
      if (!campaign) {
        return res.status(404).json({ error: "Campaign not found" });
      }
      res.json(campaign);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/warm-path/campaigns/:id", async (req, res) => {
    try {
      const userId = await getAppUserId();
      if (!await ownedCampaign(req.params.id, userId)) {
        return res.status(404).json({ error: "Campaign not found" });
      }
      const input = campaignInput.partial().parse(req.body);
      const campaign = await storage.updateOutreachCampaign(req.params.id, input);
      res.json(campaign);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/warm-path/campaigns/:id", async (req, res) => {
    try {
      if (!await ownedCampaign(req.params.id, await getAppUserId())) {
        return res.status(404).json({ error: "Campaign not found" });
      }
      await storage.deleteOutreachCampaign(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/warm-path/campaigns/:id/strategy", async (req, res) => {
    try {
      const userId = await getAppUserId();
      const campaign = await ownedCampaign(req.params.id, userId);
      if (!campaign) {
        return res.status(404).json({ error: "Campaign not found" });
      }
      const strategy = await planWarmPathStrategy(
        campaign,
        await userContext(userId),
      );
      const updated = await storage.updateOutreachCampaign(campaign.id, {
        strategy,
      });
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/warm-path/campaigns/:id/contacts", async (req, res) => {
    try {
      if (!await ownedCampaign(req.params.id, await getAppUserId())) {
        return res.status(404).json({ error: "Campaign not found" });
      }
      const contacts = await storage.listOutreachContacts(req.params.id);
      res.json(contacts);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/warm-path/campaigns/:id/contacts", async (req, res) => {
    try {
      if (!await ownedCampaign(req.params.id, await getAppUserId())) {
        return res.status(404).json({ error: "Campaign not found" });
      }
      const rawList = Array.isArray(req.body)
        ? req.body
        : Array.isArray(req.body.contacts)
          ? req.body.contacts
          : parseContacts(String(req.body.text || ""));
      const parsedContacts = rawList.flatMap((item: unknown) => {
        if (typeof item === "string") {
          const parsed = parseContacts(item)[0];
          return parsed ? [parsed] : [];
        }
        const normalizedItem =
          typeof item === "object" && item !== null && "profileUrl" in item
            ? {
                ...item,
                profileUrl: normalizeProfileUrl(
                  String((item as { profileUrl?: unknown }).profileUrl || ""),
                ),
              }
            : item;
        const parsed = contactInput.safeParse(normalizedItem);
        return parsed.success ? [parsed.data] : [];
      });

      if (!parsedContacts.length) {
        return res.status(400).json({
          error: "No valid contacts found. Add a name and optional LinkedIn profile URL.",
        });
      }
      const contacts = await storage.createOutreachContacts(
        parsedContacts.map((contact: z.infer<typeof contactInput>) => ({
          ...contact,
          campaignId: req.params.id,
        })),
      );
      res.status(201).json(contacts);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/warm-path/campaigns/:id/prioritize", async (req, res) => {
    try {
      const campaign = await ownedCampaign(
        req.params.id,
        await getAppUserId(),
      );
      if (!campaign) {
        return res.status(404).json({ error: "Campaign not found" });
      }
      const contacts = await storage.listOutreachContacts(campaign.id);
      const results = await prioritizeContacts(campaign, contacts);
      const byId = new Map(results.map((result) => [result.id, result]));
      const updated = await Promise.all(
        contacts.map((contact) => {
          const result = byId.get(contact.id);
          if (!result) {
            return contact;
          }
          return storage.updateOutreachContact(contact.id, {
            roleCategory: result.roleCategory,
            priorityScore: Math.max(
              0,
              Math.min(100, Number(result.priorityScore) || 0),
            ),
            priorityReason: result.priorityReason,
            relationshipBasis: result.relationshipBasis,
          });
        }),
      );
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/warm-path/contacts/:id/draft", async (req, res) => {
    try {
      const userId = await getAppUserId();
      const contact = await ownedContact(req.params.id, userId);
      if (!contact) {
        return res.status(404).json({ error: "Contact not found" });
      }
      const campaign = await ownedCampaign(contact.campaignId, userId);
      if (!campaign) {
        return res.status(404).json({ error: "Campaign not found" });
      }
      const draft = await draftWarmOutreach(
        campaign,
        contact,
        await userContext(campaign.userId),
      );
      const updated = await storage.updateOutreachContact(contact.id, {
        draftNote: draft.note,
        draftMessage: draft.message,
      });
      res.json({ ...updated, fallbackUsed: draft.fallbackUsed });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/warm-path/contacts/:id", async (req, res) => {
    try {
      const contact = await ownedContact(req.params.id, await getAppUserId());
      if (!contact) {
        return res.status(404).json({ error: "Contact not found" });
      }
      const input = contactPatch.parse(req.body);
      const updated = await storage.updateOutreachContact(contact.id, {
        ...input,
        sentAt: input.status === "sent" ? new Date() : contact.sentAt,
      });
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/warm-path/contacts/:id", async (req, res) => {
    try {
      if (!await ownedContact(req.params.id, await getAppUserId())) {
        return res.status(404).json({ error: "Contact not found" });
      }
      await storage.deleteOutreachContact(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
}
