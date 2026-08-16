import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { AlertTriangle, Copy, ExternalLink, Loader2, RefreshCw, Send, ShieldCheck, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { OutreachContact, OutreachCampaign, WarmPathStrategy } from "@shared/schema";

type CampaignForm = {
  targetCompany: string;
  targetRole: string;
  location: string;
  jobDescription: string;
  dailyCap: number;
};

type Contact = OutreachContact & {
  fallbackUsed?: boolean;
};

const emptyForm: CampaignForm = {
  targetCompany: "",
  targetRole: "",
  location: "",
  jobDescription: "",
  dailyCap: 15,
};

function isSentToday(sentAt: Date | string | null): boolean {
  if (!sentAt) {
    return false;
  }
  const date = new Date(sentAt);
  const today = new Date();
  return date.getFullYear() === today.getFullYear()
    && date.getMonth() === today.getMonth()
    && date.getDate() === today.getDate();
}

export default function WarmPath() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [form, setForm] = useState<CampaignForm>(emptyForm);
  const [paste, setPaste] = useState("");
  const [selected, setSelected] = useState<Contact | null>(null);
  const [selectedCampaignId, setSelectedCampaignId] = useState("");
  const [showNewCampaign, setShowNewCampaign] = useState(false);

  const { data: campaigns = [], isLoading: loadingCampaigns } = useQuery<OutreachCampaign[]>({
    queryKey: ["/api/warm-path/campaigns"],
  });

  useEffect(() => {
    if (!selectedCampaignId && campaigns[0]) {
      setSelectedCampaignId(campaigns[0].id);
    }
    if (
      selectedCampaignId &&
      !campaigns.some((campaign) => campaign.id === selectedCampaignId)
    ) {
      setSelectedCampaignId(campaigns[0]?.id || "");
    }
  }, [campaigns, selectedCampaignId]);

  const campaign = campaigns.find((item) => item.id === selectedCampaignId);
  const strategy = (campaign?.strategy || {}) as Partial<WarmPathStrategy>;
  const contactsQueryKey = [`/api/warm-path/campaigns/${campaign?.id}/contacts`];
  const { data: contacts = [], isLoading: loadingContacts } = useQuery<Contact[]>({
    queryKey: contactsQueryKey,
    enabled: !!campaign,
  });

  const invalidateCampaigns = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/warm-path/campaigns"] });
    if (campaign) {
      queryClient.invalidateQueries({ queryKey: contactsQueryKey });
    }
  };

  const createCampaignMutation = useMutation({
    mutationFn: async (data: CampaignForm) => {
      const response = await apiRequest("POST", "/api/warm-path/campaigns", data);
      return response.json() as Promise<OutreachCampaign>;
    },
    onSuccess: (created) => {
      setSelectedCampaignId(created.id);
      setShowNewCampaign(false);
      setForm(emptyForm);
      invalidateCampaigns();
      toast({ title: "Campaign created", description: "Your warm-path plan is ready." });
    },
    onError: (error: Error) => {
      toast({ title: "Could not create campaign", description: error.message, variant: "destructive" });
    },
  });

  const strategyMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest(
        "POST",
        `/api/warm-path/campaigns/${campaign?.id}/strategy`,
      );
      return response.json() as Promise<OutreachCampaign>;
    },
    onSuccess: () => {
      invalidateCampaigns();
      toast({ title: "Strategy refreshed" });
    },
    onError: (error: Error) => {
      toast({ title: "Could not refresh strategy", description: error.message, variant: "destructive" });
    },
  });

  const campaignPatchMutation = useMutation({
    mutationFn: async (data: Partial<OutreachCampaign>) => {
      const response = await apiRequest(
        "PATCH",
        `/api/warm-path/campaigns/${campaign?.id}`,
        data,
      );
      return response.json() as Promise<OutreachCampaign>;
    },
    onSuccess: () => {
      invalidateCampaigns();
      toast({ title: "Campaign updated" });
    },
    onError: (error: Error) => {
      toast({ title: "Could not update campaign", description: error.message, variant: "destructive" });
    },
  });

  const campaignDeleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/warm-path/campaigns/${campaign?.id}`);
    },
    onSuccess: () => {
      setSelectedCampaignId("");
      invalidateCampaigns();
      toast({ title: "Campaign deleted" });
    },
    onError: (error: Error) => {
      toast({ title: "Could not delete campaign", description: error.message, variant: "destructive" });
    },
  });

  const importContactsMutation = useMutation({
    mutationFn: async (text: string) => {
      const response = await apiRequest(
        "POST",
        `/api/warm-path/campaigns/${campaign?.id}/contacts`,
        { text },
      );
      return response.json() as Promise<Contact[]>;
    },
    onSuccess: () => {
      setPaste("");
      invalidateCampaigns();
      toast({ title: "Contacts imported" });
    },
    onError: (error: Error) => {
      toast({ title: "Could not import contacts", description: error.message, variant: "destructive" });
    },
  });

  const prioritizeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest(
        "POST",
        `/api/warm-path/campaigns/${campaign?.id}/prioritize`,
      );
      return response.json() as Promise<Contact[]>;
    },
    onSuccess: () => {
      invalidateCampaigns();
      toast({ title: "Contacts prioritized" });
    },
    onError: (error: Error) => {
      toast({ title: "Could not prioritize contacts", description: error.message, variant: "destructive" });
    },
  });

  const draftMutation = useMutation({
    mutationFn: async (contactId: string) => {
      const response = await apiRequest(
        "POST",
        `/api/warm-path/contacts/${contactId}/draft`,
      );
      return response.json() as Promise<Contact>;
    },
    onSuccess: (draft) => {
      setSelected(draft);
      invalidateCampaigns();
      toast({
        title: draft.fallbackUsed ? "Generic draft ready" : "Draft generated",
        description: draft.fallbackUsed
          ? "AI was unavailable, so review this generic template carefully."
          : "Review and edit before sending.",
      });
    },
    onError: (error: Error) => {
      toast({ title: "Could not generate draft", description: error.message, variant: "destructive" });
    },
  });

  const contactPatchMutation = useMutation({
    mutationFn: async ({ contactId, data }: { contactId: string; data: Partial<Contact> }) => {
      const response = await apiRequest(
        "PATCH",
        `/api/warm-path/contacts/${contactId}`,
        data,
      );
      return response.json() as Promise<Contact>;
    },
    onSuccess: (updated) => {
      setSelected(updated);
      invalidateCampaigns();
      toast({ title: "Contact updated" });
    },
    onError: (error: Error) => {
      toast({ title: "Could not update contact", description: error.message, variant: "destructive" });
    },
  });

  const sentToday = useMemo(
    () => contacts.filter((contact) => isSentToday(contact.sentAt)).length,
    [contacts],
  );
  const capExceeded = !!campaign && sentToday >= campaign.dailyCap;

  const createCampaign = (event: React.FormEvent) => {
    event.preventDefault();
    createCampaignMutation.mutate(form);
  };

  const copyTheme = async (theme: string) => {
    await navigator.clipboard.writeText(theme);
    setLocation("/quick-generate");
    toast({ title: "Content theme copied", description: "Paste it into Quick Idea." });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6" data-testid="page-warm-path">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Warm Paths</h1>
          <p className="text-muted-foreground mt-1">
            Find genuine reasons to connect, then review and send everything yourself.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => setShowNewCampaign(true)}
          data-testid="button-new-campaign"
        >
          New campaign
        </Button>
      </div>

      <Card
        className="border-amber-200 bg-amber-50/50 dark:bg-amber-950/20"
        data-testid="compliance-notice"
      >
        <CardContent className="p-4 flex gap-3 text-sm">
          <ShieldCheck className="h-5 w-5 text-amber-700 shrink-0" />
          <p>
            <strong>Human-in-the-loop:</strong> CareerSpark never sends LinkedIn
            invites or messages. LinkedIn does not provide an invite API; automation
            can violate its Terms and put accounts at risk. Review, edit, copy,
            open the profile, and send manually.
          </p>
        </CardContent>
      </Card>

      {loadingCampaigns && <Skeleton className="h-48 w-full" />}

      {(!campaign && !loadingCampaigns || showNewCampaign) && (
        <Card>
          <CardHeader>
            <CardTitle>Create a warm-path campaign</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={createCampaign}
              className="grid md:grid-cols-2 gap-4"
              data-testid="form-create-campaign"
            >
              <Input
                placeholder="Target company"
                value={form.targetCompany}
                onChange={(event) => setForm({ ...form, targetCompany: event.target.value })}
                required
                data-testid="input-target-company"
              />
              <Input
                placeholder="Target role"
                value={form.targetRole}
                onChange={(event) => setForm({ ...form, targetRole: event.target.value })}
                required
                data-testid="input-target-role"
              />
              <Input
                placeholder="Location or remote"
                value={form.location}
                onChange={(event) => setForm({ ...form, location: event.target.value })}
                required
                data-testid="input-location"
              />
              <Input
                type="number"
                min={1}
                max={100}
                value={form.dailyCap}
                onChange={(event) => setForm({ ...form, dailyCap: Number(event.target.value) })}
                data-testid="input-daily-cap"
              />
              <Textarea
                className="md:col-span-2"
                placeholder="Optional job description"
                value={form.jobDescription}
                onChange={(event) => setForm({ ...form, jobDescription: event.target.value })}
              />
              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={createCampaignMutation.isPending}
                  data-testid="button-create-campaign"
                >
                  {createCampaignMutation.isPending && (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  )}
                  Create campaign and plan
                </Button>
                {campaign && (
                  <Button type="button" variant="ghost" onClick={() => setShowNewCampaign(false)}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {campaign && !showNewCampaign && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Select value={campaign.id} onValueChange={setSelectedCampaignId}>
              <SelectTrigger className="w-[280px]" data-testid="select-campaign">
                <SelectValue placeholder="Select campaign" />
              </SelectTrigger>
              <SelectContent>
                {campaigns.map((item) => (
                  <SelectItem value={item.id} key={item.id}>
                    {item.targetCompany} · {item.targetRole}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              disabled={campaignPatchMutation.isPending}
              onClick={() => campaignPatchMutation.mutate({
                status: campaign.status === "archived" ? "active" : "archived",
              })}
            >
              {campaign.status === "archived" ? "Unarchive" : "Archive"}
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-destructive"
                  disabled={campaignDeleteMutation.isPending}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this campaign?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This permanently deletes the campaign and all of its contacts. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={() => campaignDeleteMutation.mutate()}
                  >
                    Delete campaign
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>

          <div className="grid lg:grid-cols-[1fr_320px] gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>
                    {campaign.targetCompany} · {campaign.targetRole}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">{campaign.location}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={strategyMutation.isPending}
                  onClick={() => strategyMutation.mutate()}
                  data-testid="button-regenerate-strategy"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh plan
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {strategy.fallbackUsed && (
                  <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
                    AI generation was unavailable, so this is a generic template. Personalize it with your own facts.
                  </p>
                )}
                <h3 className="font-semibold">Strategy</h3>
                <div>
                  <p className="text-sm font-medium">Prioritize</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {(strategy.priorityCategories || []).map((item, index) => (
                      <Badge key={index} variant="secondary">
                        {item.category}: {item.why}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium">Where to look manually</p>
                  <ul className="list-disc pl-5 text-sm text-muted-foreground">
                    {(strategy.discoverySuggestions || []).map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-medium">Inbound content prompts</p>
                  <ul className="list-disc pl-5 text-sm text-muted-foreground">
                    {(strategy.inboundContentThemes || []).map((theme, index) => (
                      <li key={index}>
                        {theme}
                        <Button
                          variant="ghost"
                          className="h-auto p-0 text-xs text-primary ml-1"
                          onClick={() => copyTheme(theme)}
                        >
                          Copy to Quick Idea
                        </Button>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card className={capExceeded ? "border-red-300" : ""}>
              <CardHeader>
                <CardTitle className="text-base">Daily guidance</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">
                  {sentToday}
                  <span className="text-sm font-normal text-muted-foreground">
                    {" "}/ {campaign.dailyCap} sent today
                  </span>
                </p>
                {capExceeded && (
                  <p className="mt-3 text-sm text-red-700 flex gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    Today’s sends exceed your guidance cap. Keep volume thoughtful—LinkedIn limits and account-restriction risk apply.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Contacts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Textarea
                  placeholder="Paste one person per line: name - headline - company | LinkedIn URL"
                  value={paste}
                  onChange={(event) => setPaste(event.target.value)}
                  data-testid="textarea-contact-import"
                />
                <div className="flex flex-col gap-2">
                  <Button
                    onClick={() => importContactsMutation.mutate(paste)}
                    disabled={!paste.trim() || importContactsMutation.isPending}
                    data-testid="button-import-contacts"
                  >
                    Import
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => prioritizeMutation.mutate()}
                    disabled={prioritizeMutation.isPending}
                    data-testid="button-prioritize"
                  >
                    Prioritize
                  </Button>
                </div>
              </div>
              {loadingContacts ? (
                <Skeleton className="h-40 w-full" />
              ) : (
                <div className="divide-y">
                  {contacts.map((contact) => (
                    <button
                      key={contact.id}
                      onClick={() => setSelected(contact)}
                      className="w-full text-left py-3 flex flex-wrap items-center gap-3 hover:bg-muted/30"
                      data-testid={`contact-row-${contact.id}`}
                    >
                      <span className="font-medium min-w-40">
                        {contact.name}
                        <small className="block text-muted-foreground font-normal">
                          {contact.headline || contact.company || "No details"}
                        </small>
                      </span>
                      <Badge variant="outline">{contact.roleCategory}</Badge>
                      <span className="text-sm font-semibold">{contact.priorityScore}/100</span>
                      <span className="text-sm text-muted-foreground flex-1">
                        {contact.relationshipBasis || contact.priorityReason || "No relationship basis yet"}
                      </span>
                      <Badge>{contact.status}</Badge>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selected?.name}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {selected.headline || selected.company}
              </p>
              {selected.fallbackUsed && (
                <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
                  AI was unavailable. This is a generic template; review it carefully and add only genuine facts.
                </p>
              )}
              <div>
                <label className="text-sm font-medium">
                  Connection note{" "}
                  <span className="text-muted-foreground">
                    ({(selected.draftNote || "").length}/300)
                  </span>
                </label>
                <Textarea
                  value={selected.draftNote || ""}
                  maxLength={300}
                  onChange={(event) => setSelected({
                    ...selected,
                    draftNote: event.target.value,
                  })}
                  data-testid="textarea-draft-note"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Follow-up message</label>
                <Textarea
                  value={selected.draftMessage || ""}
                  onChange={(event) => setSelected({
                    ...selected,
                    draftMessage: event.target.value,
                  })}
                  data-testid="textarea-draft-message"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={() => contactPatchMutation.mutate({
                    contactId: selected.id,
                    data: {
                      draftNote: selected.draftNote,
                      draftMessage: selected.draftMessage,
                    },
                  })}
                >
                  Save edits
                </Button>
                <Button
                  variant="outline"
                  onClick={() => draftMutation.mutate(selected.id)}
                  disabled={draftMutation.isPending}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Regenerate
                </Button>
                <Button
                  variant="outline"
                  onClick={async () => {
                    await navigator.clipboard.writeText(selected.draftNote || "");
                    toast({ title: "Copied to clipboard" });
                  }}
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Copy note
                </Button>
                {selected.profileUrl && (
                  <Button variant="outline" asChild>
                    <a href={selected.profileUrl} target="_blank" rel="noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Open profile
                    </a>
                  </Button>
                )}
                <Button
                  onClick={() => contactPatchMutation.mutate({
                    contactId: selected.id,
                    data: {
                      status: "sent",
                      draftNote: selected.draftNote,
                      draftMessage: selected.draftMessage,
                    },
                  })}
                >
                  <Send className="h-4 w-4 mr-2" />
                  Mark as sent
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Review and edit before sending. CareerSpark does not send on your behalf.
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
