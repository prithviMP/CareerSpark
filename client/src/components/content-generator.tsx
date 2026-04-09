import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Copy, RefreshCw, Check, Save, Send, ArrowRight, ArrowLeft, Users, MessageSquare, Eye } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { LinkedInPreview } from "@/components/linkedin-preview";

interface ContentGeneratorProps {
  personas?: Array<{ id: string; name: string }>;
}

const STEPS = [
  { number: 1, label: "Pick Persona", icon: Users },
  { number: 2, label: "Describe Topic", icon: MessageSquare },
  { number: 3, label: "Review & Save", icon: Eye },
];

function StepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center gap-0 mb-8">
      {STEPS.map((step, idx) => {
        const isCompleted = currentStep > step.number;
        const isActive = currentStep === step.number;
        const Icon = step.icon;

        return (
          <div key={step.number} className="flex items-center flex-1">
            <div className="flex flex-col items-center gap-1.5 min-w-0">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all ${
                  isCompleted
                    ? "bg-primary border-primary text-primary-foreground"
                    : isActive
                    ? "bg-primary/10 border-primary text-primary"
                    : "bg-muted border-border text-muted-foreground"
                }`}
              >
                {isCompleted ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </div>
              <span
                className={`text-xs font-medium whitespace-nowrap ${
                  isActive ? "text-primary" : isCompleted ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {step.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 mb-5 transition-colors ${
                  currentStep > step.number ? "bg-primary" : "bg-border"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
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
  const [step, setStep] = useState(1);
  const [topic, setTopic] = useState("");
  const [selectedPersona, setSelectedPersona] = useState("");
  const [variations, setVariations] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const { toast } = useToast();

  const selectedPersonaName = personas.find((p) => p.id === selectedPersona)?.name || "";

  const generateMutation = useMutation({
    mutationFn: async ({ personaId, topic }: { personaId: string; topic: string }) => {
      const res = await apiRequest("POST", "/api/generate", { personaId, topic });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.variations && Array.isArray(data.variations)) {
        setVariations(data.variations);
        setStep(3);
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
    mutationFn: async ({ content, index }: { content: string; index: number }) => {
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
      toast({ title: "Draft saved", description: "Your post has been saved as a draft" });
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
      toast({ title: "Error", description: "Failed to copy to clipboard", variant: "destructive" });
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
      toast({ title: "Published!", description: "Your post has been published successfully" });
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to publish post", variant: "destructive" });
    }
  };

  const handleStartOver = () => {
    setStep(1);
    setVariations([]);
    setTopic("");
    setSelectedPersona("");
  };

  return (
    <div>
      <StepIndicator currentStep={step} />

      {/* Step 1: Pick Persona */}
      {step === 1 && (
        <Card>
          <CardContent className="pt-6 pb-8">
            <div className="max-w-lg mx-auto space-y-6">
              <div className="text-center space-y-1 mb-6">
                <h2 className="text-lg font-semibold">Choose a Persona</h2>
                <p className="text-sm text-muted-foreground">
                  Pick the AI writing style you want to generate content in
                </p>
              </div>

              <div className="grid gap-3">
                {personas.map((persona) => (
                  <button
                    key={persona.id}
                    onClick={() => setSelectedPersona(persona.id)}
                    className={`flex items-center gap-4 rounded-lg border-2 px-4 py-3 text-left transition-all hover:bg-accent ${
                      selectedPersona === persona.id
                        ? "border-primary bg-primary/5"
                        : "border-border"
                    }`}
                    data-testid={`select-persona-option-${persona.id}`}
                  >
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold shrink-0 ${
                        selectedPersona === persona.id
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {persona.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{persona.name}</p>
                    </div>
                    {selectedPersona === persona.id && (
                      <Check className="h-4 w-4 text-primary shrink-0" />
                    )}
                  </button>
                ))}
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  onClick={() => setStep(2)}
                  disabled={!selectedPersona}
                  data-testid="button-next-step-1"
                  className="gap-2"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Describe Topic */}
      {step === 2 && (
        <Card>
          <CardContent className="pt-6 pb-8">
            <div className="max-w-lg mx-auto space-y-6">
              <div className="text-center space-y-1 mb-2">
                <h2 className="text-lg font-semibold">Describe Your Topic</h2>
                <p className="text-sm text-muted-foreground">
                  What should the post be about? Be as specific or general as you like.
                </p>
              </div>

              {selectedPersonaName && (
                <div className="flex items-center gap-2 justify-center">
                  <span className="text-xs text-muted-foreground">Writing as:</span>
                  <Badge variant="secondary" className="gap-1">
                    <Users className="h-3 w-3" />
                    {selectedPersonaName}
                  </Badge>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="topic" className="text-sm font-medium">
                  Topic or Subject
                </Label>
                <Textarea
                  id="topic"
                  placeholder="e.g., AI trends in 2025, productivity hacks for founders, lessons from my first year as a manager..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="min-h-32 resize-none"
                  data-testid="input-topic"
                />
                <p className="text-xs text-muted-foreground">
                  More specific topics tend to produce better results
                </p>
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button variant="ghost" onClick={() => setStep(1)} className="gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                <Button
                  onClick={handleGenerate}
                  disabled={!topic.trim() || generateMutation.isPending}
                  data-testid="button-generate"
                  className="gap-2"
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
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Review & Save */}
      {step === 3 && (
        <div className="space-y-4">
          {generateMutation.isPending ? (
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div className="flex gap-2">
                  {[0, 1, 2].map((i) => (
                    <Skeleton key={i} className="h-9 flex-1 rounded-md" />
                  ))}
                </div>
                <PreviewSkeleton />
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-muted-foreground">Topic:</span>
                  <Badge variant="secondary" className="text-xs max-w-[240px] truncate">
                    {topic}
                  </Badge>
                  <span className="text-xs text-muted-foreground">Persona:</span>
                  <Badge variant="secondary" className="text-xs">
                    <Users className="h-3 w-3 mr-1" />
                    {selectedPersonaName}
                  </Badge>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleStartOver}
                  className="gap-2 shrink-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Start Over
                </Button>
              </div>

              <Card>
                <CardContent className="pt-6">
                  <Tabs defaultValue="0" className="w-full">
                    <TabsList className="grid w-full grid-cols-3 mb-4">
                      <TabsTrigger value="0">Variation 1</TabsTrigger>
                      <TabsTrigger value="1">Variation 2</TabsTrigger>
                      <TabsTrigger value="2">Variation 3</TabsTrigger>
                    </TabsList>
                    {variations.map((content, index) => (
                      <TabsContent key={index} value={index.toString()} className="space-y-4">
                        <LinkedInPreview content={content} />

                        <div className="flex gap-2 flex-wrap pt-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCopy(content, index)}
                            data-testid={`button-copy-${index}`}
                            className="gap-1.5"
                          >
                            {copiedIndex === index ? (
                              <><Check className="h-3.5 w-3.5" /> Copied!</>
                            ) : (
                              <><Copy className="h-3.5 w-3.5" /> Copy</>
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
                </CardContent>
              </Card>
            </>
          )}
        </div>
      )}
    </div>
  );
}
