import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { LinkedInPreview } from "@/components/linkedin-preview";
import {
  Sparkles,
  Copy,
  Check,
  Save,
  Send,
  RefreshCw,
  Plus,
  Users,
  ChevronDown,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLocation } from "wouter";
import type { Persona } from "@shared/schema";

function PostCardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-border p-5 space-y-3 flex-1">
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="space-y-1.5">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-3 w-36" />
        </div>
      </div>
      <Skeleton className="h-3.5 w-full" />
      <Skeleton className="h-3.5 w-5/6" />
      <Skeleton className="h-3.5 w-4/5" />
      <Skeleton className="h-3.5 w-3/4" />
      <Skeleton className="h-3.5 w-2/3" />
      <div className="pt-2 flex gap-2">
        <Skeleton className="h-8 w-20 rounded-md" />
        <Skeleton className="h-8 w-24 rounded-md" />
        <Skeleton className="h-8 w-24 rounded-md" />
      </div>
    </div>
  );
}

export default function Generate() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [topic, setTopic] = useState("");
  const [selectedPersonaId, setSelectedPersonaId] = useState("");
  const [variations, setVariations] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [hasGenerated, setHasGenerated] = useState(false);

  const { data: personas = [], isLoading: personasLoading } = useQuery<Persona[]>({
    queryKey: ["/api/personas"],
  });
  const readyPersonas = personas.filter((p) => p.status === "ready");
  const selectedPersona = readyPersonas.find((p) => p.id === selectedPersonaId);

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/generate", {
        personaId: selectedPersonaId,
        topic,
      });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.variations && Array.isArray(data.variations)) {
        setVariations(data.variations);
        setHasGenerated(true);
        toast({ title: "Content generated!", description: `${data.variations.length} variations ready` });
      }
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to generate content", variant: "destructive" });
    },
  });

  const saveDraftMutation = useMutation({
    mutationFn: async ({ content }: { content: string }) => {
      const res = await apiRequest("POST", "/api/posts", {
        personaId: selectedPersonaId,
        content,
        topic,
        variations,
        status: "draft",
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({ title: "Draft saved" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to save", variant: "destructive" });
    },
  });

  const handlePublish = async (content: string) => {
    try {
      const res = await apiRequest("POST", "/api/posts", {
        personaId: selectedPersonaId,
        content,
        topic,
        variations,
        status: "draft",
      });
      const post = await res.json();
      await apiRequest("POST", `/api/posts/${post.id}/publish`);
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({ title: "Published!", description: "Post published successfully" });
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to publish", variant: "destructive" });
    }
  };

  const handleCopy = async (content: string, index: number) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      toast({ title: "Error", description: "Failed to copy", variant: "destructive" });
    }
  };

  const handleGenerate = () => {
    if (!topic.trim() || !selectedPersonaId) return;
    generateMutation.mutate();
  };

  const handleReset = () => {
    setVariations([]);
    setHasGenerated(false);
    setTopic("");
  };

  const canGenerate = topic.trim().length > 0 && selectedPersonaId;

  return (
    <div className="space-y-10">
      {/* Hero */}
      <div className="text-center space-y-3 pt-4">
        <h1 className="text-4xl font-bold tracking-tight" data-testid="text-generate-title">
          What will you{" "}
          <span className="text-primary">create</span> today?
        </h1>
        <p className="text-muted-foreground text-base">
          Your AI writing assistant is ready{" "}
          <Sparkles className="inline h-4 w-4 text-yellow-400" />
        </p>
      </div>

      {/* Input bar */}
      {readyPersonas.length === 0 && !personasLoading ? (
        <div className="max-w-lg mx-auto text-center py-6 space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mx-auto">
            <Users className="h-8 w-8 text-muted-foreground/60" />
          </div>
          <div>
            <h3 className="text-base font-semibold mb-1">No personas ready yet</h3>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">
              Create a persona first — the AI learns a creator's writing style and generates posts in their voice
            </p>
          </div>
          <Button
            onClick={() => setLocation("/personas")}
            data-testid="button-create-first-persona"
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Your First Persona
          </Button>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-2 bg-white border border-border rounded-xl shadow-sm px-3 py-2">
            {/* Persona dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5 shrink-0 text-sm font-medium px-2"
                  data-testid="select-persona-dropdown"
                >
                  {selectedPersona ? (
                    <span className="flex items-center gap-1.5">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                        {selectedPersona.name.slice(0, 1)}
                      </span>
                      {selectedPersona.name}
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Users className="h-3.5 w-3.5" />
                      Pick persona
                    </span>
                  )}
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="min-w-40">
                {readyPersonas.map((p) => (
                  <DropdownMenuItem
                    key={p.id}
                    onClick={() => setSelectedPersonaId(p.id)}
                    data-testid={`select-persona-option-${p.id}`}
                    className="gap-2"
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-primary text-[10px] font-bold shrink-0">
                      {p.name.slice(0, 1)}
                    </span>
                    {p.name}
                    {selectedPersonaId === p.id && <Check className="h-3.5 w-3.5 ml-auto text-primary" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="w-px h-6 bg-border shrink-0" />

            <Input
              placeholder="Try: leadership lessons, AI in 2025, remote work tips…"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && canGenerate && handleGenerate()}
              className="border-0 shadow-none focus-visible:ring-0 bg-transparent text-sm"
              data-testid="input-topic"
            />

            <Button
              onClick={handleGenerate}
              disabled={!canGenerate || generateMutation.isPending}
              data-testid="button-generate"
              className="shrink-0 gap-1.5"
              size="sm"
            >
              {generateMutation.isPending ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {generateMutation.isPending ? "Writing…" : "Create"}
            </Button>
          </div>

          {hasGenerated && (
            <div className="mt-2 flex justify-center">
              <button
                onClick={handleReset}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                data-testid="button-start-over"
              >
                Start over
              </button>
            </div>
          )}
        </div>
      )}

      {/* Results */}
      {(generateMutation.isPending || hasGenerated) && (
        <div>
          {hasGenerated && (
            <div className="flex items-center gap-3 mb-4">
              <span className="text-sm font-medium text-muted-foreground">Generated posts</span>
              <Badge variant="secondary" className="text-xs">
                {selectedPersona?.name}
              </Badge>
              <Badge variant="outline" className="text-xs max-w-[200px] truncate">
                {topic}
              </Badge>
            </div>
          )}

          <div className="flex gap-4 items-start">
            {generateMutation.isPending ? (
              <>
                <PostCardSkeleton />
                <PostCardSkeleton />
                <PostCardSkeleton />
              </>
            ) : (
              variations.map((content, index) => (
                <div
                  key={index}
                  className="flex-1 bg-white rounded-xl border border-border overflow-hidden"
                  data-testid={`card-variation-${index}`}
                >
                  <div className="p-4 border-b border-border flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Variation {index + 1}
                    </span>
                  </div>
                  <div className="p-4">
                    <LinkedInPreview content={content} />
                  </div>
                  <div className="px-4 pb-4 flex gap-2 flex-wrap">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopy(content, index)}
                      data-testid={`button-copy-${index}`}
                      className="gap-1.5 text-xs"
                    >
                      {copiedIndex === index ? (
                        <><Check className="h-3.5 w-3.5" /> Copied</>
                      ) : (
                        <><Copy className="h-3.5 w-3.5" /> Copy</>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => saveDraftMutation.mutate({ content })}
                      disabled={saveDraftMutation.isPending}
                      data-testid={`button-save-draft-${index}`}
                      className="gap-1.5 text-xs"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save Draft
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handlePublish(content)}
                      data-testid={`button-publish-${index}`}
                      className="gap-1.5 text-xs"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Publish
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
