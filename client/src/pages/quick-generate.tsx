import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Sparkles, RefreshCw, Copy, Check, Save, Lightbulb, ArrowRight, Users } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { LinkedInPreview } from "@/components/linkedin-preview";
import { useLocation } from "wouter";
import type { Persona } from "@shared/schema";

interface QuickPost {
  personaId: string;
  personaName: string;
  content: string;
}

interface ContentIdea {
  id: string;
  ideaText: string;
  category: string;
  reasoning: string;
  targetPersonaId: string | null;
  generatedAt: string;
  used: string;
}

export default function QuickGenerate() {
  const [idea, setIdea] = useState("");
  const [posts, setPosts] = useState<QuickPost[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: personas = [] } = useQuery<Persona[]>({
    queryKey: ["/api/personas"],
  });

  const readyPersonas = personas.filter((p) => p.status === "ready");

  const { data: ideasData, isLoading: ideasLoading } = useQuery<{ ideas: ContentIdea[] }>({
    queryKey: ["/api/ideas"],
    enabled: readyPersonas.length > 0,
  });

  const ideas = ideasData?.ideas || [];

  const generateIdeasMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/ideas/generate", {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ideas"] });
      toast({ title: "New ideas generated!", description: "Fresh content ideas are ready" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to generate ideas", variant: "destructive" });
    },
  });

  const refreshIdeasMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/ideas/refresh", {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ideas"] });
      toast({ title: "Ideas refreshed!", description: "All new content ideas loaded" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to refresh ideas", variant: "destructive" });
    },
  });

  const generateMutation = useMutation({
    mutationFn: async (idea: string) => {
      const res = await apiRequest("POST", "/api/generate-quick", { idea });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.posts && Array.isArray(data.posts)) {
        setPosts(data.posts);
        toast({ title: "Posts generated!", description: `Created ${data.posts.length} posts across your personas` });
      }
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to generate posts", variant: "destructive" });
    },
  });

  const saveDraftMutation = useMutation({
    mutationFn: async ({ content, personaId }: { content: string; personaId: string }) => {
      const res = await apiRequest("POST", "/api/posts", {
        personaId,
        content,
        topic: idea,
        status: "draft",
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({ title: "Draft saved", description: "Your post has been saved as a draft" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to save draft", variant: "destructive" });
    },
  });

  const handleGenerate = () => {
    if (!idea.trim()) return;
    generateMutation.mutate(idea);
  };

  const handleCopy = async (content: string, postId: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(postId);
      setTimeout(() => setCopiedId(null), 2000);
      toast({ title: "Copied!", description: "Content copied to clipboard" });
    } catch {
      toast({ title: "Error", description: "Failed to copy to clipboard", variant: "destructive" });
    }
  };

  const handleSaveDraft = (content: string, personaId: string) => {
    saveDraftMutation.mutate({ content, personaId });
  };

  const handleUseIdea = (ideaText: string, ideaId: string) => {
    setIdea(ideaText);
    setPosts([]);
    apiRequest("POST", `/api/ideas/${ideaId}/use`, {}).catch(console.error);
    toast({ title: "Idea selected!", description: "Click 'Generate Posts' to create content" });
    document.getElementById("idea-input")?.scrollIntoView({ behavior: "smooth" });
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      trending: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800",
      best_practice: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800",
      persona_based: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800",
    };
    return colors[category] || "bg-muted text-muted-foreground";
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      trending: "Trending",
      best_practice: "Best Practice",
      persona_based: "Persona-Based",
    };
    return labels[category] || category;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-quick-generate-title">
          Quick Idea Generator
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Turn one idea into multiple posts using all your personas
        </p>
      </div>

      {readyPersonas.length === 0 ? (
        <div className="text-center py-20">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mx-auto mb-4">
            <Users className="h-8 w-8 text-muted-foreground/60" />
          </div>
          <h3 className="text-base font-semibold mb-2">No personas ready</h3>
          <p className="text-sm text-muted-foreground mb-6 max-w-xs mx-auto">
            Create and analyze personas first to use the Quick Idea Generator
          </p>
          <Button
            onClick={() => setLocation("/personas")}
            data-testid="button-create-persona"
            className="gap-2"
          >
            <Sparkles className="h-4 w-4" />
            Create Your First Persona
          </Button>
        </div>
      ) : (
        <>
          {/* Content Ideas Section */}
          {ideasLoading ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-4 w-64" />
                </div>
                <div className="flex gap-2">
                  <Skeleton className="h-8 w-32" />
                  <Skeleton className="h-8 w-24" />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i}>
                    <div className="p-5 space-y-3">
                      <div className="flex gap-2">
                        <Skeleton className="h-5 w-20 rounded-full" />
                        <Skeleton className="h-5 w-16 rounded-full" />
                      </div>
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-4/5" />
                      <Skeleton className="h-8 w-full" />
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ) : ideas.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <h2 className="text-base font-semibold flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-primary" />
                    Recommended Ideas
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    AI-generated based on your personas and LinkedIn best practices
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => generateIdeasMutation.mutate()}
                    disabled={generateIdeasMutation.isPending || refreshIdeasMutation.isPending}
                    data-testid="button-generate-more-ideas"
                    className="gap-1.5"
                  >
                    {generateIdeasMutation.isPending ? (
                      <><RefreshCw className="h-3.5 w-3.5 animate-spin" /> Generating...</>
                    ) : (
                      <><Sparkles className="h-3.5 w-3.5" /> More Ideas</>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => refreshIdeasMutation.mutate()}
                    disabled={refreshIdeasMutation.isPending || generateIdeasMutation.isPending}
                    data-testid="button-refresh-ideas"
                    className="gap-1.5"
                  >
                    {refreshIdeasMutation.isPending ? (
                      <><RefreshCw className="h-3.5 w-3.5 animate-spin" /> Refreshing...</>
                    ) : (
                      <><RefreshCw className="h-3.5 w-3.5" /> Refresh</>
                    )}
                  </Button>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {ideas.map((contentIdea, index) => {
                  const targetPersona = contentIdea.targetPersonaId
                    ? personas.find((p) => p.id === contentIdea.targetPersonaId)
                    : null;

                  return (
                    <Card
                      key={contentIdea.id}
                      className="hover-elevate cursor-pointer"
                      data-testid={`card-idea-${index}`}
                    >
                      <CardHeader className="space-y-3 pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <Badge
                            variant="outline"
                            className={getCategoryColor(contentIdea.category)}
                            data-testid={`badge-category-${index}`}
                          >
                            {getCategoryLabel(contentIdea.category)}
                          </Badge>
                          {targetPersona && (
                            <Badge variant="secondary" className="text-xs shrink-0" data-testid={`badge-persona-${index}`}>
                              {targetPersona.name}
                            </Badge>
                          )}
                        </div>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <p className="text-sm leading-relaxed" data-testid={`text-idea-${index}`}>
                                {contentIdea.ideaText}
                              </p>
                            </TooltipTrigger>
                            {contentIdea.reasoning && (
                              <TooltipContent className="max-w-xs">
                                <p className="text-xs">{contentIdea.reasoning}</p>
                              </TooltipContent>
                            )}
                          </Tooltip>
                        </TooltipProvider>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full gap-1.5"
                          onClick={() => handleUseIdea(contentIdea.ideaText, contentIdea.id)}
                          data-testid={`button-use-idea-${index}`}
                        >
                          Use This Idea
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Input card */}
          <Card id="idea-input">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Your Idea</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="idea">What do you want to post about?</Label>
                <Textarea
                  id="idea"
                  placeholder="e.g., The future of AI in workplace productivity, lessons from building a startup..."
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  className="min-h-28 resize-none"
                  data-testid="input-idea"
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-muted-foreground">
                  Will generate posts using {readyPersonas.length}{" "}
                  {readyPersonas.length === 1 ? "persona" : "personas"}
                </p>
                <Button
                  onClick={handleGenerate}
                  disabled={!idea.trim() || generateMutation.isPending}
                  data-testid="button-generate-quick"
                  className="gap-2"
                >
                  {generateMutation.isPending ? (
                    <><RefreshCw className="h-4 w-4 animate-spin" /> Generating...</>
                  ) : (
                    <><Sparkles className="h-4 w-4" /> Generate Posts</>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Generated posts */}
          {posts.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold">Generated Posts</h2>
              {posts.map((post, index) => (
                <Card key={post.personaId} data-testid={`card-quick-post-${index}`}>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
                    <CardTitle className="text-sm font-semibold">{post.personaName}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <LinkedInPreview content={post.content} />

                    <div className="flex gap-2 flex-wrap">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopy(post.content, post.personaId)}
                        data-testid={`button-copy-${index}`}
                        className="gap-1.5"
                      >
                        {copiedId === post.personaId ? (
                          <><Check className="h-3.5 w-3.5" /> Copied!</>
                        ) : (
                          <><Copy className="h-3.5 w-3.5" /> Copy</>
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSaveDraft(post.content, post.personaId)}
                        disabled={saveDraftMutation.isPending}
                        data-testid={`button-save-draft-${index}`}
                        className="gap-1.5"
                      >
                        <Save className="h-3.5 w-3.5" />
                        Save as Draft
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
