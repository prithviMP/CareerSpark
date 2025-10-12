import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sparkles, Copy, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ContentGeneratorProps {
  personas?: Array<{ id: string; name: string }>;
  onGenerate?: (topic: string, personaId: string) => void;
}

export function ContentGenerator({ personas = [], onGenerate }: ContentGeneratorProps) {
  const [topic, setTopic] = useState("");
  const [selectedPersona, setSelectedPersona] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [variations, setVariations] = useState<string[]>([]);

  const handleGenerate = () => {
    if (!topic || !selectedPersona) return;
    
    setIsGenerating(true);
    //todo: remove mock functionality
    setTimeout(() => {
      setVariations([
        `The future of AI isn't just about technology—it's about ${topic}. Here are my top 3 insights... 🚀`,
        `I've been thinking a lot about ${topic} lately. The key to success is understanding that innovation starts with asking the right questions.`,
        `Hot take: ${topic} is going to completely transform how we work in the next 5 years. Here's why you should care...`
      ]);
      setIsGenerating(false);
    }, 1500);
    
    onGenerate?.(topic, selectedPersona);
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
            disabled={!topic || !selectedPersona || isGenerating}
            data-testid="button-generate"
          >
            {isGenerating ? (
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
                  <div className="bg-muted/50 rounded-lg p-4 min-h-32 whitespace-pre-wrap" data-testid={`text-variation-${index}`}>
                    {content}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" data-testid={`button-copy-${index}`}>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy
                    </Button>
                    <Button variant="outline" size="sm" data-testid={`button-edit-${index}`}>
                      Edit & Save
                    </Button>
                    <Button size="sm" data-testid={`button-publish-${index}`}>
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
