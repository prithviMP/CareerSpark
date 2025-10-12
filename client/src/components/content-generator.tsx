import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sparkles, Copy, RefreshCw, Check, Eye, EyeOff } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { LinkedInPreview } from "@/components/linkedin-preview";

interface ContentGeneratorProps {
  personas?: Array<{ id: string; name: string }>;
}

export function ContentGenerator({ personas = [] }: ContentGeneratorProps) {
  const [topic, setTopic] = useState("");
  const [selectedPersona, setSelectedPersona] = useState("");
  const [variations, setVariations] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [previewMode, setPreviewMode] = useState<{ [key: number]: boolean }>({});
  const { toast } = useToast();

  // Generate content mutation
  const generateMutation = useMutation({
    mutationFn: async ({ personaId, topic }: { personaId: string; topic: string }) => {
      const res = await apiRequest("POST", "/api/generate", {
        personaId,
        topic,
      });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.variations && Array.isArray(data.variations)) {
        setVariations(data.variations);
        setPreviewMode({}); // Reset preview mode to default (text view)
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

  // Save as draft mutation
  const saveDraftMutation = useMutation({
    mutationFn: async ({ content, index }: { content: string; index: number }) => {
      const res = await apiRequest("POST", "/api/posts", {
        personaId: selectedPersona,
        content,
        topic,
        variations: variations,
        status: 'draft',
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

  const handleSaveDraft = (content: string, index: number) => {
    saveDraftMutation.mutate({ content, index });
  };

  const handlePublish = async (content: string, index: number) => {
    // First save as draft, then publish
    try {
      const res = await apiRequest("POST", "/api/posts", {
        personaId: selectedPersona,
        content,
        topic,
        variations: variations,
        status: 'draft',
      });
      const post = await res.json();
      
      // Now publish it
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

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle>Generate Content</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="persona">Select Persona</Label>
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
            <Label htmlFor="topic">Topic or Subject</Label>
            <Textarea
              id="topic"
              placeholder="e.g., AI trends in 2025, productivity hacks, leadership tips..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="min-h-24"
              data-testid="input-topic"
            />
          </div>

          <Button 
            className="w-full" 
            onClick={handleGenerate}
            disabled={!topic || !selectedPersona || generateMutation.isPending}
            data-testid="button-generate"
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
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Generated Variations</CardTitle>
        </CardHeader>
        <CardContent>
          {variations.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <img 
                src="/attached_assets/stock_images/abstract_line_art_il_b0cb0caa.jpg" 
                alt="Creative thinking" 
                className="h-32 w-32 mx-auto mb-4 object-contain opacity-60"
              />
              <p className="text-sm">Select a persona and enter a topic to generate content</p>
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
                  <div className="space-y-3">
                    <div className="flex items-center justify-end">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setPreviewMode(prev => ({ ...prev, [index]: !prev[index] }))}
                        data-testid={`button-toggle-preview-${index}`}
                      >
                        {previewMode[index] ? (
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
                    </div>
                    
                    {previewMode[index] ? (
                      <LinkedInPreview content={content} />
                    ) : (
                      <div className="bg-muted/50 rounded-lg p-4 min-h-32 whitespace-pre-wrap" data-testid={`text-variation-${index}`}>
                        {content}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2 flex-wrap">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleCopy(content, index)}
                      data-testid={`button-copy-${index}`}
                    >
                      {copiedIndex === index ? (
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
                      onClick={() => handleSaveDraft(content, index)}
                      disabled={saveDraftMutation.isPending}
                      data-testid={`button-save-draft-${index}`}
                    >
                      Save as Draft
                    </Button>
                    <Button 
                      size="sm"
                      onClick={() => handlePublish(content, index)}
                      data-testid={`button-publish-${index}`}
                    >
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
