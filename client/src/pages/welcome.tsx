import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Users, TrendingUp, Calendar } from "lucide-react";
import { useLocation } from "wouter";

export default function Welcome() {
  const [, setLocation] = useLocation();

  const features = [
    {
      icon: Users,
      title: "Create AI Personas",
      description: "Analyze LinkedIn creators to capture their unique writing style"
    },
    {
      icon: Sparkles,
      title: "Generate Content",
      description: "Create authentic posts that sound like you or your favorite creators"
    },
    {
      icon: Calendar,
      title: "Schedule & Publish",
      description: "Plan your content calendar and publish at optimal times"
    },
    {
      icon: TrendingUp,
      title: "Track Analytics",
      description: "Monitor engagement and optimize your content strategy"
    }
  ];

  return (
    <div className="flex items-center justify-center min-h-screen p-6 bg-gradient-to-br from-primary/5 via-background to-background">
      <div className="max-w-4xl w-full space-y-8">
        <div className="text-center space-y-4">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary mb-4">
            <Sparkles className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-4xl font-bold" data-testid="text-welcome-title">
            Welcome to LinkedIn Growth AI
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Generate LinkedIn content that sounds like you - or like the creators you admire - with AI that learns writing styles
          </p>
        </div>

        <div className="relative">
          <img 
            src="/attached_assets/stock_images/minimalist_line_art__6c6f94c4.jpg" 
            alt="Get started with AI content generation" 
            className="h-64 w-full object-contain opacity-80"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {features.map((feature) => (
            <Card key={feature.title} className="hover-elevate">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <feature.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex gap-4 justify-center pt-4">
          <Button 
            size="lg" 
            onClick={() => setLocation('/personas')}
            data-testid="button-get-started"
          >
            <Sparkles className="h-5 w-5 mr-2" />
            Get Started
          </Button>
          <Button 
            size="lg" 
            variant="outline"
            onClick={() => setLocation('/dashboard')}
            data-testid="button-go-dashboard"
          >
            Go to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
