import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Users, TrendingUp, Calendar, ArrowRight, Check } from "lucide-react";

interface OnboardingTourProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete?: () => void;
}

const steps = [
  {
    title: "Welcome to LinkedIn Growth AI! 🎉",
    description: "Create authentic LinkedIn content that sounds like you - or like the creators you admire.",
    icon: Sparkles,
    image: "/attached_assets/stock_images/minimalist_line_art__6c6f94c4.jpg",
  },
  {
    title: "Create AI Personas",
    description: "Analyze successful LinkedIn creators to capture their unique writing style and voice.",
    icon: Users,
    steps: [
      "Enter a LinkedIn profile URL",
      "AI analyzes their recent posts",
      "Generate content in their style"
    ]
  },
  {
    title: "Generate Content",
    description: "Create engaging LinkedIn posts using your personas. Get 3 variations to choose from.",
    icon: TrendingUp,
    steps: [
      "Select a persona",
      "Enter your topic",
      "Review and edit variations",
      "Save as draft or publish"
    ]
  },
  {
    title: "Schedule & Publish",
    description: "Plan your content calendar and publish at optimal times for maximum engagement.",
    icon: Calendar,
    steps: [
      "View upcoming posts",
      "Schedule at peak times",
      "Track performance",
      "Iterate and improve"
    ]
  }
];

export function OnboardingTour({ open, onOpenChange, onComplete }: OnboardingTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const step = steps[currentStep];
  const StepIcon = step.icon;
  const isLastStep = currentStep === steps.length - 1;

  const handleNext = () => {
    if (isLastStep) {
      onComplete?.();
      onOpenChange(false);
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleSkip = () => {
    onComplete?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  index <= currentStep ? 'bg-primary' : 'bg-muted'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-3 pt-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <StepIcon className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-xl">{step.title}</DialogTitle>
              <DialogDescription className="text-base mt-1">
                {step.description}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="py-6">
          {step.image ? (
            <img 
              src={step.image} 
              alt={step.title}
              className="h-48 w-full object-contain opacity-80"
            />
          ) : (
            <div className="space-y-3">
              {step.steps?.map((stepText, index) => (
                <Card key={index} className="border-l-4 border-l-primary">
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
                      {index + 1}
                    </div>
                    <p className="text-sm">{stepText}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <DialogFooter className="flex justify-between sm:justify-between">
          <Button variant="ghost" onClick={handleSkip}>
            Skip Tutorial
          </Button>
          <Button onClick={handleNext} data-testid={`button-${isLastStep ? 'finish' : 'next'}`}>
            {isLastStep ? (
              <>
                <Check className="h-4 w-4 mr-2" />
                Get Started
              </>
            ) : (
              <>
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
