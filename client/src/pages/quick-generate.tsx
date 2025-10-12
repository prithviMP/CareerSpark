import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, RefreshCw, Eye, EyeOff, Copy, Check, Save } from "lucide-react";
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

export default function QuickGenerate() {
  const [idea, setIdea] = useState("");
  const [posts, setPosts] = useState<QuickPost[]>([]);
  const [previewMode, setPreviewMode] = useState<{ [key: string]: boolean }>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Fetch personas
  const { data: personas = [] } = useQuery<Persona[]>({
    queryKey: ["/api/personas"],
  });

  const readyPersonas = personas.filter(p => p.status === 'ready');

  // Generate quick posts mutation
  const generateMutation = useMutation({
    mutationFn: async (idea: string) => {
      const res = await apiRequest("POST", "/api/generate-quick", { idea });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.posts && Array.isArray(data.posts)) {
        setPosts(data.posts);
        setPreviewMode({}); // Reset preview mode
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
          <Card>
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
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setPreviewMode(prev => ({ ...prev, [post.personaId]: !prev[post.personaId] }))}
                      data-testid={`button-toggle-preview-${index}`}
                    >
                      {previewMode[post.personaId] ? (
                        <>
                          <EyeOff className="h-4 w-4 mr-2" />
                          Hide Preview
                        </>
                      ) : (
                        <>
                          <Eye className="h-4 w-4 mr-2" />
                          LinkedIn Preview
                        </>
                      )}
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {previewMode[post.personaId] ? (
                      <LinkedInPreview content={post.content} />
                    ) : (
                      <div className="bg-muted/50 rounded-lg p-4 min-h-32 whitespace-pre-wrap" data-testid={`text-post-content-${index}`}>
                        {post.content}
                      </div>
                    )}
                    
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
