import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, RefreshCw, Copy, Check, Save, Lightbulb, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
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

  // Fetch personas
  const { data: personas = [] } = useQuery<Persona[]>({
    queryKey: ["/api/personas"],
  });

  const readyPersonas = personas.filter(p => p.status === 'ready');

  // Fetch content ideas
  const { data: ideasData, isLoading: ideasLoading } = useQuery<{ ideas: ContentIdea[] }>({
    queryKey: ["/api/ideas"],
    enabled: readyPersonas.length > 0,
  });

  const ideas = ideasData?.ideas || [];

  // Generate fresh ideas mutation
  const generateIdeasMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/ideas/generate", {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ideas"] });
      toast({
        title: "New ideas generated!",
        description: "Fresh content ideas are ready for you",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate ideas",
        variant: "destructive",
      });
    },
  });

  // Refresh ideas mutation
  const refreshIdeasMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/ideas/refresh", {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ideas"] });
      toast({
        title: "Ideas refreshed!",
        description: "All new content ideas loaded",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to refresh ideas",
        variant: "destructive",
      });
    },
  });

  // Generate quick posts mutation
  const generateMutation = useMutation({
    mutationFn: async (idea: string) => {
      const res = await apiRequest("POST", "/api/generate-quick", { idea });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.posts && Array.isArray(data.posts)) {
        setPosts(data.posts);
        toast({
          title: "Posts generated!",
          description: `Created ${data.posts.length} posts across your personas`,
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate posts",
        variant: "destructive",
      });
    },
  });

  // Save as draft mutation
  const saveDraftMutation = useMutation({
    mutationFn: async ({ content, personaId }: { content: string; personaId: string }) => {
      const res = await apiRequest("POST", "/api/posts", {
        personaId,
        content,
        topic: idea,
        status: 'draft',
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({
        title: "Draft saved",
        description: "Your post has been saved as a draft",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save draft",
        variant: "destructive",
      });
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
      toast({
        title: "Copied!",
        description: "Content copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const handleSaveDraft = (content: string, personaId: string) => {
    saveDraftMutation.mutate({ content, personaId });
  };

  const handleUseIdea = (ideaText: string, ideaId: string) => {
    setIdea(ideaText);
    setPosts([]);
    
    // Mark idea as used
    apiRequest("POST", `/api/ideas/${ideaId}/use`, {}).catch(console.error);
    
    toast({
      title: "Idea selected!",
      description: "Click 'Generate Posts' to create content",
    });

    // Scroll to the input section
    document.getElementById('idea-input')?.scrollIntoView({ behavior: 'smooth' });
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      trending: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800",
      thought_leadership: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800",
      personal_story: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800",
      industry_insight: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800",
      engagement: "bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-200 dark:border-pink-800",
      tutorial: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-200 dark:border-cyan-800",
    };
    return colors[category] || "bg-muted text-muted-foreground";
  };

  const getCategoryLabel = (category: string) => {
    const labels: { [key: string]: string } = {
      trending: "Trending",
      thought_leadership: "Thought Leadership",
      personal_story: "Personal Story",
      industry_insight: "Industry Insight",
      engagement: "Engagement",
      tutorial: "Tutorial",
    };
    return labels[category] || category;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-quick-generate-title">Quick Idea Generator</h1>
        <p className="text-muted-foreground">Turn one idea into multiple posts using all your personas</p>
      </div>

      {readyPersonas.length === 0 ? (
        <Card>
          <CardContent className="text-center py-16">
            <img 
              src="/attached_assets/stock_images/abstract_line_art_il_b0cb0caa.jpg" 
              alt="Get started" 
              className="h-48 w-48 mx-auto mb-6 object-contain opacity-70"
            />
            <h3 className="text-lg font-semibold mb-2">No personas ready</h3>
            <p className="text-muted-foreground mb-6">
              Create and analyze personas first to use the Quick Idea Generator
            </p>
            <Button onClick={() => setLocation('/personas')} data-testid="button-create-persona">
              <Sparkles className="h-4 w-4 mr-2" />
              Create Your First Persona
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Content Ideas Section */}
          {ideasLoading ? (
            <Card>
              <CardContent className="py-12 text-center">
                <RefreshCw className="h-8 w-8 mx-auto mb-4 animate-spin text-muted-foreground" />
                <p className="text-muted-foreground">Loading fresh content ideas...</p>
              </CardContent>
            </Card>
          ) : ideas.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-primary" />
                    Recommended Ideas for You
                  </h2>
                  <p className="text-sm text-muted-foreground">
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
                  >
                    {generateIdeasMutation.isPending ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generate More
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => refreshIdeasMutation.mutate()}
                    disabled={refreshIdeasMutation.isPending || generateIdeasMutation.isPending}
                    data-testid="button-refresh-ideas"
                  >
                    {refreshIdeasMutation.isPending ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Refreshing...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Refresh
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {ideas.map((contentIdea, index) => {
                  const targetPersona = contentIdea.targetPersonaId
                    ? personas.find(p => p.id === contentIdea.targetPersonaId)
                    : null;

                  return (
                    <Card 
                      key={contentIdea.id} 
                      className="hover-elevate cursor-pointer transition-all"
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
                            <Badge variant="secondary" className="text-xs" data-testid={`badge-persona-${index}`}>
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
                          className="w-full"
                          onClick={() => handleUseIdea(contentIdea.ideaText, contentIdea.id)}
                          data-testid={`button-use-idea-${index}`}
                        >
                          Use This Idea
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          ) : null}

          <Card id="idea-input">
            <CardHeader>
              <CardTitle>Your Idea</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="idea">What do you want to post about?</Label>
                <Textarea
                  id="idea"
                  placeholder="e.g., The future of AI in workplace productivity, lessons from building a startup, my morning routine for success..."
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  className="min-h-32"
                  data-testid="input-idea"
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="text-sm text-muted-foreground">
                  Will generate posts using {readyPersonas.length} {readyPersonas.length === 1 ? 'persona' : 'personas'}
                </div>
                <Button 
                  onClick={handleGenerate}
                  disabled={!idea.trim() || generateMutation.isPending}
                  data-testid="button-generate-quick"
                >
                  {generateMutation.isPending ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Generate Posts
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {posts.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Generated Posts</h2>
              {posts.map((post, index) => (
                <Card key={post.personaId} data-testid={`card-quick-post-${index}`}>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
                    <CardTitle className="text-base">{post.personaName}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <LinkedInPreview content={post.content} />
                    
                    <div className="flex gap-2 flex-wrap">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleCopy(post.content, post.personaId)}
                        data-testid={`button-copy-${index}`}
                      >
                        {copiedId === post.personaId ? (
                          <>
                            <Check className="h-4 w-4 mr-2" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4 mr-2" />
                            Copy
                          </>
                        )}
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleSaveDraft(post.content, post.personaId)}
                        disabled={saveDraftMutation.isPending}
                        data-testid={`button-save-draft-${index}`}
                      >
                        <Save className="h-4 w-4 mr-2" />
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
