import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, Users, Calendar, BarChart3 } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { PostCard } from "@/components/post-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { OnboardingTour } from "@/components/onboarding-tour";
import { useLocation } from "wouter";
import type { Post, Persona } from "@/../../shared/schema";

interface AnalyticsData {
  totals: {
    views: number;
    likes: number;
    comments: number;
    shares: number;
  };
  avgEngagement: string;
  postCount: number;
  analytics: Array<{
    id: string;
    postId: string;
    views: number;
    likes: number;
    comments: number;
    shares: number;
    engagementRate: number;
  }>;
}

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [showOnboarding, setShowOnboarding] = useState(false);

  const { data: posts = [], isLoading: postsLoading } = useQuery<Post[]>({
    queryKey: ['/api/posts'],
  });

  const { data: personas = [], isLoading: personasLoading } = useQuery<Persona[]>({
    queryKey: ['/api/personas'],
  });

  const { data: analytics, isLoading: analyticsLoading } = useQuery<AnalyticsData>({
    queryKey: ['/api/analytics'],
  });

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

  const isLoading = postsLoading || personasLoading || analyticsLoading;

  // Calculate stats from real data
  const publishedPosts = posts.filter(p => p.status === 'published');
  const scheduledPosts = posts.filter(p => p.status === 'scheduled');
  const readyPersonas = personas.filter(p => p.status === 'ready');
  
  // Get upcoming scheduled posts (sorted by scheduled time)
  const upcomingPosts = scheduledPosts
    .filter(p => p.scheduledFor)
    .sort((a, b) => new Date(a.scheduledFor!).getTime() - new Date(b.scheduledFor!).getTime())
    .slice(0, 3);

  // Format engagement number
  const formatEngagement = (num: number) => {
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const totalEngagement = analytics?.totals 
    ? analytics.totals.likes + analytics.totals.comments + analytics.totals.shares
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-dashboard-title">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's your content overview</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Posts"
          value={isLoading ? "..." : publishedPosts.length.toString()}
          description="Published in total"
          icon={TrendingUp}
        />
        <StatCard
          title="Personas"
          value={isLoading ? "..." : readyPersonas.length.toString()}
          description="Ready to use"
          icon={Users}
        />
        <StatCard
          title="Scheduled"
          value={isLoading ? "..." : scheduledPosts.length.toString()}
          description="Posts in queue"
          icon={Calendar}
        />
        <StatCard
          title="Engagement"
          value={isLoading ? "..." : formatEngagement(totalEngagement)}
          description="Total interactions"
          icon={BarChart3}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
            <CardTitle>Upcoming Posts</CardTitle>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setLocation('/posts')}
              data-testid="button-view-all"
            >
              View All
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <p className="text-sm text-muted-foreground">Loading posts...</p>
            ) : upcomingPosts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No upcoming scheduled posts</p>
            ) : (
              upcomingPosts.map((post) => {
                const persona = personas.find(p => p.id === post.personaId);
                return (
                  <PostCard
                    key={post.id}
                    id={post.id}
                    content={post.content}
                    status={post.status as 'draft' | 'published' | 'scheduled' | 'failed'}
                    personaName={persona?.name || 'Unknown'}
                    scheduledFor={post.scheduledFor ? new Date(post.scheduledFor).toLocaleString() : undefined}
                    onEdit={(id) => setLocation(`/posts?edit=${id}`)}
                    onDelete={(id) => console.log('Delete', id)}
                    onPublish={(id) => console.log('Publish', id)}
                  />
                );
              })
            )}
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
