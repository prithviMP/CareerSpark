import { useState, useEffect } from "react";
import { TrendingUp, Users, Calendar, BarChart3 } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { PostCard } from "@/components/post-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { OnboardingTour } from "@/components/onboarding-tour";
import { useLocation } from "wouter";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    // Show onboarding for first-time users
    const hasSeenOnboarding = localStorage.getItem('hasSeenOnboarding');
    if (!hasSeenOnboarding) {
      setShowOnboarding(true);
    }
  }, []);

  const handleOnboardingComplete = () => {
    localStorage.setItem('hasSeenOnboarding', 'true');
  };
  //todo: remove mock functionality
  const mockPosts = [
    {
      id: '1',
      content: 'The future of AI isn\'t just about technology—it\'s about how we integrate it into our daily workflows to create meaningful impact. Here are my top 3 insights... 🚀',
      status: 'scheduled' as const,
      personaName: 'Dan Cook',
      scheduledFor: 'Today at 2:00 PM'
    },
    {
      id: '2',
      content: 'I\'ve been thinking a lot about product leadership lately. The key to success is understanding that innovation starts with asking the right questions.',
      status: 'draft' as const,
      personaName: 'Sarah Chen',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-dashboard-title">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's your content overview</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Posts"
          value="24"
          description="Published this month"
          icon={TrendingUp}
          trend={{ value: 12, isPositive: true }}
        />
        <StatCard
          title="Personas"
          value="3"
          description="Ready to use"
          icon={Users}
        />
        <StatCard
          title="Scheduled"
          value="8"
          description="Posts in queue"
          icon={Calendar}
        />
        <StatCard
          title="Engagement"
          value="2.4K"
          description="Total interactions"
          icon={BarChart3}
          trend={{ value: 8, isPositive: true }}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
            <CardTitle>Upcoming Posts</CardTitle>
            <Button variant="outline" size="sm" data-testid="button-view-all">View All</Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {mockPosts.map((post) => (
              <PostCard
                key={post.id}
                {...post}
                onEdit={(id) => console.log('Edit', id)}
                onDelete={(id) => console.log('Delete', id)}
                onPublish={(id) => console.log('Publish', id)}
              />
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button 
              className="w-full justify-start" 
              variant="outline" 
              onClick={() => setLocation('/personas')}
              data-testid="button-create-persona"
            >
              <Users className="h-4 w-4 mr-2" />
              Create New Persona
            </Button>
            <Button 
              className="w-full justify-start" 
              variant="outline"
              onClick={() => setLocation('/generate')}
              data-testid="button-generate-content"
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              Generate Content
            </Button>
            <Button 
              className="w-full justify-start" 
              variant="outline"
              onClick={() => setLocation('/analytics')}
              data-testid="button-view-analytics"
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              View Analytics
            </Button>
          </CardContent>
        </Card>
      </div>

      <OnboardingTour
        open={showOnboarding}
        onOpenChange={setShowOnboarding}
        onComplete={handleOnboardingComplete}
      />
    </div>
  );
}
