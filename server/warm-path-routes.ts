import type { Express } from "express";
import { z } from "zod";
import { storage } from "./storage";
import { getAppUserId } from "./resume-routes";
import { draftWarmOutreach, planWarmPathStrategy, prioritizeContacts, type WarmUserContext } from "./mastra/warm-path";
import type { OutreachCampaign } from "@shared/schema";

const campaignInput = z.object({
  targetCompany: z.string().min(1),
  targetRole: z.string().min(1),
  location: z.string().min(1),
  jobDescription: z.string().nullable().optional(),
  dailyCap: z.number().int().min(1).max(100).default(15),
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
  status: z.enum(["suggested", "queued", "sent", "accepted", "replied", "declined", "skipped"]).optional(),
});

function parseContacts(text: string): z.infer<typeof contactInput>[] {
  return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const url = line.match(/https?:\/\/(?:www\.)?linkedin\.com\/in\/[^\s|,]+/i)?.[0]?.replace(/[).]+$/, "") || null;
    const withoutUrl = line.replace(url || "", "").replace(/^\s*[-—|,]\s*/, "").trim();
    const parts = withoutUrl.split(/\s+[-—|,]\s+/).map((part) => part.trim()).filter(Boolean);
    return { name: parts[0] || withoutUrl || "Unknown contact", headline: parts[1] || null, company: parts[2] || null, profileUrl: url };
  });
}

async function userContext(userId: string): Promise<WarmUserContext> {
  const user = await storage.getUser(userId);
  const resume = await storage.getResumeByUserId(userId);
  const parsed = (resume?.parsedData || {}) as any;
  return {
    name: user?.linkedinName,
    headline: user?.linkedinHeadline,
    resumeSummary: typeof parsed.summary === "string" ? parsed.summary.slice(0, 800) : null,
    skills: Array.isArray(parsed.skills) ? parsed.skills.slice(0, 10) : [],
    experience: Array.isArray(parsed.experience) ? parsed.experience.slice(0, 5).map((r: any) => `${r.title || ""} at ${r.company || ""}`) : [],
  };
}

async function ownedCampaign(id: string, userId: string): Promise<OutreachCampaign | undefined> {
  const campaign = await storage.getOutreachCampaign(id);
  return campaign?.userId === userId ? campaign : undefined;
}

export function registerWarmPathRoutes(app: Express) {
  app.get("/api/warm-path/campaigns", async (_req, res) => {
    try { res.json(await storage.listOutreachCampaigns(await getAppUserId())); }
    catch (error: any) { res.status(500).json({ error: error.message }); }
  });
  app.post("/api/warm-path/campaigns", async (req, res) => {
    try {
      const input = campaignInput.parse(req.body);
      const userId = await getAppUserId();
      const campaign = await storage.createOutreachCampaign({ ...input, jobDescription: input.jobDescription || null, userId, strategy: null, status: "active" });
      const strategy = await planWarmPathStrategy(campaign, await userContext(userId));
      res.status(201).json(await storage.updateOutreachCampaign(campaign.id, { strategy }));
    } catch (error: any) { res.status(400).json({ error: error.message }); }
  });
  app.get("/api/warm-path/campaigns/:id", async (req, res) => {
    try { const campaign = await ownedCampaign(req.params.id, await getAppUserId()); if (!campaign) return res.status(404).json({ error: "Campaign not found" }); res.json(campaign); }
    catch (error: any) { res.status(500).json({ error: error.message }); }
  });
  app.patch("/api/warm-path/campaigns/:id", async (req, res) => {
    try { const userId = await getAppUserId(); if (!await ownedCampaign(req.params.id, userId)) return res.status(404).json({ error: "Campaign not found" }); const input = campaignInput.partial().parse(req.body); res.json(await storage.updateOutreachCampaign(req.params.id, input)); }
    catch (error: any) { res.status(400).json({ error: error.message }); }
  });
  app.delete("/api/warm-path/campaigns/:id", async (req, res) => {
    try { if (!await ownedCampaign(req.params.id, await getAppUserId())) return res.status(404).json({ error: "Campaign not found" }); await storage.deleteOutreachCampaign(req.params.id); res.json({ success: true }); }
    catch (error: any) { res.status(500).json({ error: error.message }); }
  });
  app.post("/api/warm-path/campaigns/:id/strategy", async (req, res) => {
    try { const userId = await getAppUserId(); const campaign = await ownedCampaign(req.params.id, userId); if (!campaign) return res.status(404).json({ error: "Campaign not found" }); const strategy = await planWarmPathStrategy(campaign, await userContext(userId)); res.json(await storage.updateOutreachCampaign(campaign.id, { strategy })); }
    catch (error: any) { res.status(500).json({ error: error.message }); }
  });
  app.get("/api/warm-path/campaigns/:id/contacts", async (req, res) => {
    try { if (!await ownedCampaign(req.params.id, await getAppUserId())) return res.status(404).json({ error: "Campaign not found" }); res.json(await storage.listOutreachContacts(req.params.id)); }
    catch (error: any) { res.status(500).json({ error: error.message }); }
  });
  app.post("/api/warm-path/campaigns/:id/contacts", async (req, res) => {
    try {
      if (!await ownedCampaign(req.params.id, await getAppUserId())) return res.status(404).json({ error: "Campaign not found" });
      const list = Array.isArray(req.body) ? req.body : Array.isArray(req.body.contacts) ? req.body.contacts : parseContacts(String(req.body.text || ""));
      const contacts = list.map((item: unknown) => contactInput.parse(typeof item === "string" ? parseContacts(item)[0] : item));
      res.status(201).json(await storage.createOutreachContacts(contacts.map((contact: z.infer<typeof contactInput>) => ({ ...contact, campaignId: req.params.id }))));
    } catch (error: any) { res.status(400).json({ error: error.message }); }
  });
  app.post("/api/warm-path/campaigns/:id/prioritize", async (req, res) => {
    try { const campaign = await ownedCampaign(req.params.id, await getAppUserId()); if (!campaign) return res.status(404).json({ error: "Campaign not found" }); const contacts = await storage.listOutreachContacts(campaign.id); const results: any[] = await prioritizeContacts(campaign, contacts); const byId = new Map(results.map((r) => [r.id, r])); const updated = await Promise.all(contacts.map((c) => { const r = byId.get(c.id); return r ? storage.updateOutreachContact(c.id, { roleCategory: r.roleCategory, priorityScore: Math.max(0, Math.min(100, Number(r.priorityScore) || 0)), priorityReason: r.priorityReason, relationshipBasis: r.relationshipBasis }) : c; })); res.json(updated); }
    catch (error: any) { res.status(500).json({ error: error.message }); }
  });
  app.post("/api/warm-path/contacts/:id/draft", async (req, res) => {
    try { const contact = await storage.getOutreachContact(req.params.id); const campaign = contact && await ownedCampaign(contact.campaignId, await getAppUserId()); if (!contact || !campaign) return res.status(404).json({ error: "Contact not found" }); const draft = await draftWarmOutreach(campaign, contact, await userContext(campaign.userId)); res.json(await storage.updateOutreachContact(contact.id, { draftNote: draft.note, draftMessage: draft.message })); }
    catch (error: any) { res.status(500).json({ error: error.message }); }
  });
  app.patch("/api/warm-path/contacts/:id", async (req, res) => {
    try { const contact = await storage.getOutreachContact(req.params.id); if (!contact || !await ownedCampaign(contact.campaignId, await getAppUserId())) return res.status(404).json({ error: "Contact not found" }); const input = contactPatch.parse(req.body); res.json(await storage.updateOutreachContact(contact.id, { ...input, sentAt: input.status === "sent" ? new Date() : contact.sentAt })); }
    catch (error: any) { res.status(400).json({ error: error.message }); }
  });
  app.delete("/api/warm-path/contacts/:id", async (req, res) => {
    try { const contact = await storage.getOutreachContact(req.params.id); if (!contact || !await ownedCampaign(contact.campaignId, await getAppUserId())) return res.status(404).json({ error: "Contact not found" }); await storage.deleteOutreachContact(contact.id); res.json({ success: true }); }
    catch (error: any) { res.status(500).json({ error: error.message }); }
  });
}
