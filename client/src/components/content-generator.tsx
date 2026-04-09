import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkles, Copy, RefreshCw, Check, Save, Send } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { LinkedInPreview } from "@/components/linkedin-preview";

interface ContentGeneratorProps {
  personas?: Array<{ id: string; name: string }>;
}

function PreviewSkeleton() {
  return (
    <div className="space-y-4">
      <div className="border border-border rounded-lg p-4 space-y-3">
        <div className="flex items-center gap-3">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}

export function ContentGenerator({ personas = [] }: ContentGeneratorProps) {
  const [topic, setTopic] = useState("");
  const [selectedPersona, setSelectedPersona] = useState("");
  const [variations, setVariations] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const { toast } = useToast();

  const generateMutation = useMutation({
    mutationFn: async ({
      personaId,
      topic,
    }: {
      personaId: string;
      topic: string;
    }) => {
      const res = await apiRequest("POST", "/api/generate", {
        personaId,
        topic,
      });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.variations && Array.isArray(data.variations)) {
        setVariations(data.variations);
        toast({
          title: "Content generated!",
          description: `Created ${data.variations.length} variations`,
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate content",
        variant: "destructive",
      });
    },
  });

  const saveDraftMutation = useMutation({
    mutationFn: async ({
      content,
      index,
    }: {
      content: string;
      index: number;
    }) => {
      const res = await apiRequest("POST", "/api/posts", {
        personaId: selectedPersona,
        content,
        topic,
        variations: variations,
        status: "draft",
      });
      return { data: await res.json(), index };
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
    if (!topic || !selectedPersona) return;
    generateMutation.mutate({ personaId: selectedPersona, topic });
  };

  const handleCopy = async (content: string, index: number) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
      toast({ title: "Copied!", description: "Content copied to clipboard" });
    } catch {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const handleSaveDraft = (content: string, index: number) => {
    saveDraftMutation.mutate({ content, index });
  };

  const handlePublish = async (content: string) => {
    try {
      const res = await apiRequest("POST", "/api/posts", {
        personaId: selectedPersona,
        content,
        topic,
        variations: variations,
        status: "draft",
      });
      const post = await res.json();
      await apiRequest("POST", `/api/posts/${post.id}/publish`);
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({
        title: "Published!",
        description: "Your post has been published successfully",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to publish post",
        variant: "destructive",
      });
    }
  };

  const canGenerate = !!topic.trim() && !!selectedPersona;

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Controls panel */}
      <Card className="lg:col-span-1 h-fit">
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Setup</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="persona" className="text-sm font-medium">
              Persona
            </Label>
            <Select value={selectedPersona} onValueChange={setSelectedPersona}>
              <SelectTrigger id="persona" data-testid="select-persona">
                <SelectValue placeholder="Choose a persona..." />
              </SelectTrigger>
              <SelectContent>
                {personas.map((persona) => (
                  <SelectItem key={persona.id} value={persona.id}>
                    {persona.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="topic" className="text-sm font-medium">
              Topic or Subject
            </Label>
            <Textarea
              id="topic"
              placeholder="e.g., AI trends in 2025, productivity hacks, leadership lessons..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="min-h-28 resize-none"
              data-testid="input-topic"
            />
          </div>

          <Button
            className="w-full gap-2"
            onClick={handleGenerate}
            disabled={!canGenerate || generateMutation.isPending}
            data-testid="button-generate"
          >
            {generateMutation.isPending ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Posts
              </>
            )}
          </Button>

          {!selectedPersona && (
            <p className="text-xs text-muted-foreground text-center">
              Select a persona to get started
            </p>
          )}
        </CardContent>
      </Card>

      {/* Results panel */}
      <Card className="lg:col-span-2">
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Generated Variations</CardTitle>
        </CardHeader>
        <CardContent>
          {generateMutation.isPending ? (
            <div className="space-y-4">
              <div className="flex gap-2">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-9 flex-1 rounded-md" />
                ))}
              </div>
              <PreviewSkeleton />
            </div>
          ) : variations.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted mx-auto mb-3">
                <Sparkles className="h-6 w-6 text-muted-foreground/60" />
              </div>
              <p className="text-sm">
                {canGenerate
                  ? 'Click "Generate Posts" to create variations'
                  : "Select a persona and enter a topic to generate content"}
              </p>
            </div>
          ) : (
            <Tabs defaultValue="0" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="0">Variation 1</TabsTrigger>
                <TabsTrigger value="1">Variation 2</TabsTrigger>
                <TabsTrigger value="2">Variation 3</TabsTrigger>
              </TabsList>
              {variations.map((content, index) => (
                <TabsContent key={index} value={index.toString()} className="mt-4 space-y-4">
                  <LinkedInPreview content={content} />

                  <div className="flex gap-2 flex-wrap">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopy(content, index)}
                      data-testid={`button-copy-${index}`}
                      className="gap-1.5"
                    >
                      {copiedIndex === index ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSaveDraft(content, index)}
                      disabled={saveDraftMutation.isPending}
                      data-testid={`button-save-draft-${index}`}
                      className="gap-1.5"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save Draft
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handlePublish(content)}
                      data-testid={`button-publish-${index}`}
                      className="gap-1.5"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Publish Now
                    </Button>
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
