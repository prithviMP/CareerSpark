import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Copy, ExternalLink, Loader2, RefreshCw, Send, ShieldCheck } from "lucide-react";

type Campaign = { id: string; targetCompany: string; targetRole: string; location: string; jobDescription?: string | null; dailyCap: number; strategy?: any };
type Contact = { id: string; name: string; headline?: string | null; company?: string | null; profileUrl?: string | null; roleCategory: string; relationshipBasis?: string | null; priorityScore: number; priorityReason?: string | null; status: string; draftNote?: string | null; draftMessage?: string | null; notes?: string | null };

export default function WarmPath() {
  const { toast } = useToast();
  const [form, setForm] = useState({ targetCompany: "", targetRole: "", location: "", jobDescription: "", dailyCap: 15 });
  const [paste, setPaste] = useState("");
  const [selected, setSelected] = useState<Contact | null>(null);
  const { data: campaigns = [], isLoading: loadingCampaigns } = useQuery<Campaign[]>({ queryKey: ["/api/warm-path/campaigns"] });
  const campaign = campaigns[0];
  const { data: contacts = [], isLoading: loadingContacts } = useQuery<Contact[]>({ queryKey: [`/api/warm-path/campaigns/${campaign?.id}/contacts`], enabled: !!campaign });
  const invalidate = () => { queryClient.invalidateQueries({ queryKey: ["/api/warm-path/campaigns"] }); if (campaign) queryClient.invalidateQueries({ queryKey: [`/api/warm-path/campaigns/${campaign.id}/contacts`] }); };
  const mutate = useMutation({ mutationFn: async ({ method, url, body }: { method: string; url: string; body?: any }) => (await apiRequest(method, url, body)).json(), onSuccess: (data) => { if (data?.id) setSelected(data); invalidate(); }, onError: (e: Error) => toast({ title: "Could not complete action", description: e.message, variant: "destructive" }) });
  const sentToday = useMemo(() => contacts.filter((c) => c.status === "sent").length, [contacts]);
  const strategy = campaign?.strategy || {};

  const createCampaign = (e: React.FormEvent) => { e.preventDefault(); mutate.mutate({ method: "POST", url: "/api/warm-path/campaigns", body: form }); };
  const importContacts = () => { if (!campaign || !paste.trim()) return; mutate.mutate({ method: "POST", url: `/api/warm-path/campaigns/${campaign.id}/contacts`, body: { text: paste } }); setPaste(""); };
  const updateSelected = (body: any) => selected && mutate.mutate({ method: "PATCH", url: `/api/warm-path/contacts/${selected.id}`, body });
  const copy = async (value: string) => { await navigator.clipboard.writeText(value); toast({ title: "Copied to clipboard" }); };

  return <div className="max-w-6xl mx-auto space-y-6" data-testid="page-warm-path">
    <div>
      <h1 className="text-2xl font-bold">Warm Paths</h1>
      <p className="text-muted-foreground mt-1">Find genuine reasons to connect, then review and send everything yourself.</p>
    </div>
    <Card className="border-amber-200 bg-amber-50/50 dark:bg-amber-950/20" data-testid="compliance-notice">
      <CardContent className="p-4 flex gap-3 text-sm"><ShieldCheck className="h-5 w-5 text-amber-700 shrink-0" /><p><strong>Human-in-the-loop:</strong> CareerSpark never sends LinkedIn invites or messages. LinkedIn does not provide an invite API; automation can violate its Terms and put accounts at risk. Review, edit, copy, open the profile, and send manually.</p></CardContent>
    </Card>
    {!campaign && !loadingCampaigns && <Card><CardHeader><CardTitle>Create a warm-path campaign</CardTitle></CardHeader><CardContent><form onSubmit={createCampaign} className="grid md:grid-cols-2 gap-4" data-testid="form-create-campaign">
      <Input placeholder="Target company" value={form.targetCompany} onChange={(e) => setForm({ ...form, targetCompany: e.target.value })} required data-testid="input-target-company" />
      <Input placeholder="Target role" value={form.targetRole} onChange={(e) => setForm({ ...form, targetRole: e.target.value })} required data-testid="input-target-role" />
      <Input placeholder="Location or remote" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required data-testid="input-location" />
      <Input type="number" min={1} max={100} value={form.dailyCap} onChange={(e) => setForm({ ...form, dailyCap: Number(e.target.value) })} data-testid="input-daily-cap" />
      <Textarea className="md:col-span-2" placeholder="Optional job description" value={form.jobDescription} onChange={(e) => setForm({ ...form, jobDescription: e.target.value })} />
      <Button type="submit" disabled={mutate.isPending} data-testid="button-create-campaign">{mutate.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Create campaign and plan</Button>
    </form></CardContent></Card>}
    {campaign && <><div className="grid lg:grid-cols-[1fr_320px] gap-6">
      <Card><CardHeader className="flex flex-row items-center justify-between"><div><CardTitle>{campaign.targetCompany} · {campaign.targetRole}</CardTitle><p className="text-sm text-muted-foreground">{campaign.location}</p></div><Button variant="outline" size="sm" onClick={() => mutate.mutate({ method: "POST", url: `/api/warm-path/campaigns/${campaign.id}/strategy` })} data-testid="button-regenerate-strategy"><RefreshCw className="h-4 w-4 mr-2" />Refresh plan</Button></CardHeader><CardContent className="space-y-4">
        <h3 className="font-semibold">Strategy</h3>
        <div><p className="text-sm font-medium">Prioritize</p><div className="flex flex-wrap gap-2 mt-2">{(strategy.priorityCategories || []).map((x: any, i: number) => <Badge key={i} variant="secondary">{x.category}: {x.why}</Badge>)}</div></div>
        <div><p className="text-sm font-medium">Where to look manually</p><ul className="list-disc pl-5 text-sm text-muted-foreground">{(strategy.discoverySuggestions || []).map((x: string, i: number) => <li key={i}>{x}</li>)}</ul></div>
        <div><p className="text-sm font-medium">Inbound content prompts</p><ul className="list-disc pl-5 text-sm text-muted-foreground">{(strategy.inboundContentThemes || []).map((x: string, i: number) => <li key={i}>{x} <Button variant="ghost" className="h-auto p-0 text-xs text-primary" onClick={() => window.location.href = `/quick-generate?topic=${encodeURIComponent(x)}`}>Use in content</Button></li>)}</ul></div>
      </CardContent></Card>
      <Card className={contacts.length - sentToday > campaign.dailyCap ? "border-red-300" : ""}><CardHeader><CardTitle className="text-base">Daily guidance</CardTitle></CardHeader><CardContent><p className="text-3xl font-bold">{sentToday} <span className="text-sm font-normal text-muted-foreground">/ {campaign.dailyCap} sent</span></p>{contacts.length > campaign.dailyCap && <p className="mt-3 text-sm text-red-700 flex gap-2"><AlertTriangle className="h-4 w-4 shrink-0" />Your queue exceeds today’s guidance cap. Keep volume thoughtful—LinkedIn limits and account-restriction risk apply.</p>}</CardContent></Card>
    </div>
    <Card><CardHeader><CardTitle>Contacts</CardTitle></CardHeader><CardContent className="space-y-4">
      <div className="flex gap-2"><Textarea placeholder="Paste one person per line: name - headline - company | LinkedIn URL" value={paste} onChange={(e) => setPaste(e.target.value)} data-testid="textarea-contact-import" /><Button onClick={importContacts} disabled={!paste.trim()} data-testid="button-import-contacts">Import</Button><Button variant="outline" onClick={() => mutate.mutate({ method: "POST", url: `/api/warm-path/campaigns/${campaign.id}/prioritize` })} data-testid="button-prioritize">Prioritize</Button></div>
      {loadingContacts ? <Skeleton className="h-40 w-full" /> : <div className="divide-y">{contacts.map((contact) => <button key={contact.id} onClick={() => setSelected(contact)} className="w-full text-left py-3 flex flex-wrap items-center gap-3 hover:bg-muted/30" data-testid={`contact-row-${contact.id}`}><span className="font-medium min-w-40">{contact.name}<small className="block text-muted-foreground font-normal">{contact.headline || contact.company || "No details"}</small></span><Badge variant="outline">{contact.roleCategory}</Badge><span className="text-sm font-semibold">{contact.priorityScore}/100</span><span className="text-sm text-muted-foreground flex-1">{contact.relationshipBasis || contact.priorityReason || "No relationship basis yet"}</span><Badge>{contact.status}</Badge></button>)}</div>}
    </CardContent></Card></>}
    <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}><DialogContent className="max-w-2xl"><DialogHeader><DialogTitle>{selected?.name}</DialogTitle></DialogHeader>{selected && <div className="space-y-4"><p className="text-sm text-muted-foreground">{selected.headline || selected.company}</p><div><label className="text-sm font-medium">Connection note <span className="text-muted-foreground">({(selected.draftNote || "").length}/300)</span></label><Textarea value={selected.draftNote || ""} maxLength={300} onChange={(e) => setSelected({ ...selected, draftNote: e.target.value })} data-testid="textarea-draft-note" /></div><div><label className="text-sm font-medium">Follow-up message</label><Textarea value={selected.draftMessage || ""} onChange={(e) => setSelected({ ...selected, draftMessage: e.target.value })} data-testid="textarea-draft-message" /></div><div className="flex flex-wrap gap-2"><Button onClick={() => updateSelected({ draftNote: selected.draftNote, draftMessage: selected.draftMessage })}>Save edits</Button><Button variant="outline" onClick={() => mutate.mutate({ method: "POST", url: `/api/warm-path/contacts/${selected.id}/draft` })}><RefreshCw className="h-4 w-4 mr-2" />Regenerate</Button><Button variant="outline" onClick={() => copy(selected.draftNote || "")}><Copy className="h-4 w-4 mr-2" />Copy note</Button>{selected.profileUrl && <Button variant="outline" asChild><a href={selected.profileUrl} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4 mr-2" />Open profile</a></Button>}<Button onClick={() => updateSelected({ status: "sent", draftNote: selected.draftNote, draftMessage: selected.draftMessage })}><Send className="h-4 w-4 mr-2" />Mark as sent</Button></div><p className="text-xs text-muted-foreground">Review and edit before sending. CareerSpark does not send on your behalf.</p></div>}</DialogContent></Dialog>
  </div>;
}
