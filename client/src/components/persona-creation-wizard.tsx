import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, ArrowRight, ArrowLeft, Check, Loader2, Copy, Plus, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface PersonaCreationWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete?: () => void;
}

export function PersonaCreationWizard({ open, onOpenChange, onComplete }: PersonaCreationWizardProps) {
  const [step, setStep] = useState(1);
  const [isCreating, setIsCreating] = useState(false);
  const [isScraping, setIsScraping] = useState(false);
  const { toast } = useToast();

  // Form state
  const [personaName, setPersonaName] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [samplePosts, setSamplePosts] = useState<string[]>([""]);

  const totalSteps = 3;
  const progress = (step / totalSteps) * 100;

  const handleAddPost = () => {
    if (samplePosts.length < 15) {
      setSamplePosts([...samplePosts, ""]);
    }
  };

  const handleRemovePost = (index: number) => {
    if (samplePosts.length > 1) {
      setSamplePosts(samplePosts.filter((_, i) => i !== index));
    }
  };

  const handlePostChange = (index: number, value: string) => {
    const newPosts = [...samplePosts];
    newPosts[index] = value;
    setSamplePosts(newPosts);
  };

  const handleNext = () => {
    if (step === 1 && !personaName.trim()) {
      toast({
        title: "Name required",
        description: "Please enter a name for your persona",
        variant: "destructive",
      });
      return;
    }

    if (step === 2) {
      const validPosts = samplePosts.filter(p => p.trim().length > 0);
      if (validPosts.length < 3) {
        toast({
          title: "More posts needed",
          description: "Please add at least 3 sample posts",
          variant: "destructive",
        });
        return;
      }
    }

    setStep(step + 1);
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleScrapeLinkedIn = async () => {
    if (!linkedinUrl.trim()) {
      toast({
        title: "URL Required",
        description: "Please enter a LinkedIn profile URL first",
        variant: "destructive",
      });
      return;
    }

    setIsScraping(true);

    try {
      const response = await apiRequest("POST", "/api/scrape-linkedin", {
        profileUrl: linkedinUrl,
      });

      const { posts, profileName, totalPosts } = await response.json();

      // Auto-fill persona name if empty
      if (!personaName && profileName) {
        setPersonaName(profileName);
      }

      // Set the scraped posts
      setSamplePosts(posts);

      toast({
        title: "Posts scraped successfully!",
        description: `Found ${totalPosts} posts from ${profileName || 'this profile'}. You can now proceed to the next step.`,
      });

      // Auto-advance to step 2
      setStep(2);
    } catch (error: any) {
      toast({
        title: "Scraping failed",
        description: error.message || "Failed to scrape LinkedIn profile. Make sure the URL is correct and the profile is public.",
        variant: "destructive",
      });
    } finally {
      setIsScraping(false);
    }
  };

  const handleCreate = async () => {
    const validPosts = samplePosts.filter(p => p.trim().length > 0);
    
    if (validPosts.length < 3) {
      toast({
        title: "Error",
        description: "Please provide at least 3 sample posts",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);

    try {
      await apiRequest("POST", "/api/personas/manual", {
        name: personaName,
        linkedinProfileUrl: linkedinUrl || null,
        samplePosts: validPosts,
        status: 'analyzing',
      });

      toast({
        title: "Persona created!",
        description: "AI is analyzing the writing style. This may take a moment.",
      });

      // Invalidate personas query
      queryClient.invalidateQueries({ queryKey: ["/api/personas"] });

      // Reset form
      setPersonaName("");
      setLinkedinUrl("");
      setSamplePosts([""]);
      setStep(1);
      
      onComplete?.();
      onOpenChange(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create persona",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          {/* Step progress indicator */}
          <div className="flex items-center gap-0 mb-4">
            {[
              { n: 1, label: "Name" },
              { n: 2, label: "Posts" },
              { n: 3, label: "Review" },
            ].map(({ n, label }, idx) => (
              <div key={n} className="flex items-center flex-1">
                <div className="flex flex-col items-center gap-1 min-w-0">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold border-2 transition-all ${
                      step > n
                        ? "bg-primary border-primary text-primary-foreground"
                        : step === n
                        ? "bg-primary/10 border-primary text-primary"
                        : "bg-muted border-border text-muted-foreground"
                    }`}
                  >
                    {step > n ? <Check className="h-3.5 w-3.5" /> : n}
                  </div>
                  <span
                    className={`text-xs ${
                      step === n
                        ? "font-medium text-primary"
                        : "text-muted-foreground"
                    }`}
                  >
                    {label}
                  </span>
                </div>
                {idx < 2 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 mb-4 transition-colors ${
                      step > n ? "bg-primary" : "bg-border"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 shrink-0">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-lg">
                {step === 1 && "Name Your Persona"}
                {step === 2 && "Add Sample Posts"}
                {step === 3 && "Review & Create"}
              </DialogTitle>
              <DialogDescription className="text-sm mt-0.5">
                {step === 1 && "Give your AI persona a memorable name"}
                {step === 2 && "Paste 3-10 posts from the creator you want to emulate"}
                {step === 3 && "Review your persona before creating"}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="py-6">
          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="persona-name">Persona Name *</Label>
                <Input
                  id="persona-name"
                  placeholder="e.g., Dan Koe Style, Gary Vee Energy"
                  value={personaName}
                  onChange={(e) => setPersonaName(e.target.value)}
                  data-testid="input-persona-name"
                />
                <p className="text-sm text-muted-foreground">
                  Choose a name that represents the writing style
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="linkedin-url">LinkedIn Profile URL</Label>
                <div className="flex gap-2">
                  <Input
                    id="linkedin-url"
                    placeholder="https://linkedin.com/in/creator-name"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    data-testid="input-linkedin-url"
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    onClick={handleScrapeLinkedIn}
                    disabled={isScraping || !linkedinUrl.trim()}
                    data-testid="button-scrape-linkedin"
                  >
                    {isScraping ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </>
                    ) : (
                      "Auto-Fill Posts"
                    )}
                  </Button>
                </div>
                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="p-3">
                    <p className="text-sm text-muted-foreground">
                      <strong className="text-foreground">Quick Start:</strong> Paste a LinkedIn profile URL and click "Auto-Fill Posts" to automatically scrape their top 10 posts, or manually add posts in the next step.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <Card className="bg-muted/50 border-dashed">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Copy className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium mb-1">How to get sample posts:</p>
                      <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                        <li>Visit the creator's LinkedIn profile</li>
                        <li>Copy 3-10 of their recent posts</li>
                        <li>Paste each post in a separate field below</li>
                      </ol>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                {samplePosts.map((post, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Post {index + 1}</Label>
                      {samplePosts.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemovePost(index)}
                          data-testid={`button-remove-post-${index}`}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <Textarea
                      placeholder="Paste a sample post here..."
                      value={post}
                      onChange={(e) => handlePostChange(index, e.target.value)}
                      className="min-h-[100px]"
                      data-testid={`textarea-post-${index}`}
                    />
                  </div>
                ))}
              </div>

              {samplePosts.length < 15 && (
                <Button
                  variant="outline"
                  onClick={handleAddPost}
                  className="w-full"
                  data-testid="button-add-post"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Another Post ({samplePosts.length}/15)
                </Button>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <Card>
                <CardContent className="p-4 space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Persona Name</p>
                    <p className="font-semibold">{personaName}</p>
                  </div>
                  {linkedinUrl && (
                    <div>
                      <p className="text-sm text-muted-foreground">LinkedIn Profile</p>
                      <p className="text-sm truncate">{linkedinUrl}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-muted-foreground">Sample Posts</p>
                    <p className="font-semibold">
                      {samplePosts.filter(p => p.trim().length > 0).length} posts
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-primary/20 bg-primary/5">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Sparkles className="h-5 w-5 text-primary mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium mb-1">What happens next:</p>
                      <ul className="space-y-1 text-muted-foreground">
                        <li>• AI analyzes writing style, tone, and patterns</li>
                        <li>• Persona will be ready in ~30 seconds</li>
                        <li>• Start generating content in this style!</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        <DialogFooter className="flex justify-between sm:justify-between">
          <div>
            {step > 1 && (
              <Button variant="ghost" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            )}
          </div>
          <div>
            {step < totalSteps ? (
              <Button onClick={handleNext} data-testid="button-next-step">
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button 
                onClick={handleCreate} 
                disabled={isCreating}
                data-testid="button-create-persona"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Create Persona
                  </>
                )}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
