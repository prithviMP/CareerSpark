import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, Users, Calendar, BarChart3, Sparkles, ArrowRight } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { PostCard } from "@/components/post-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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

function StatCardSkeleton() {
  return (
    <Card>
      <div className="p-6 space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-4 rounded" />
        </div>
        <Skeleton className="h-8 w-16" />
        <Skeleton className="h-3 w-32" />
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [showOnboarding, setShowOnboarding] = useState(false);

  const { data: posts = [], isLoading: postsLoading } = useQuery<Post[]>({
    queryKey: ["/api/posts"],
  });

  const { data: personas = [], isLoading: personasLoading } = useQuery<Persona[]>({
    queryKey: ["/api/personas"],
  });

  const { data: analytics, isLoading: analyticsLoading } = useQuery<AnalyticsData>({
    queryKey: ["/api/analytics"],
  });

  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem("hasSeenOnboarding");
    if (!hasSeenOnboarding) {
      setShowOnboarding(true);
    }
  }, []);

  const handleOnboardingComplete = () => {
    localStorage.setItem("hasSeenOnboarding", "true");
  };

  const isLoading = postsLoading || personasLoading || analyticsLoading;

  const publishedPosts = posts.filter((p) => p.status === "published");
  const scheduledPosts = posts.filter((p) => p.status === "scheduled");
  const readyPersonas = personas.filter((p) => p.status === "ready");

  const upcomingPosts = scheduledPosts
    .filter((p) => p.scheduledFor)
    .sort(
      (a, b) =>
        new Date(a.scheduledFor!).getTime() - new Date(b.scheduledFor!).getTime()
    )
    .slice(0, 3);

  const formatEngagement = (num: number) => {
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const totalEngagement = analytics?.totals
    ? analytics.totals.likes + analytics.totals.comments + analytics.totals.shares
    : 0;

  // Compute trend values vs prior 30-day period
  const now = Date.now();
  const thirtyDays = 30 * 24 * 60 * 60 * 1000;
  const publishedThisMonth = publishedPosts.filter(
    (p) => p.publishedAt && now - new Date(p.publishedAt).getTime() < thirtyDays
  ).length;
  const publishedLastMonth = publishedPosts.filter((p) => {
    if (!p.publishedAt) return false;
    const age = now - new Date(p.publishedAt).getTime();
    return age >= thirtyDays && age < 2 * thirtyDays;
  }).length;
  const postsTrend =
    publishedLastMonth > 0
      ? Math.round(((publishedThisMonth - publishedLastMonth) / publishedLastMonth) * 100)
      : publishedThisMonth > 0
      ? 100
      : 0;

  // Engagement trend: last 7 posts vs the 7 before
  const recentAnalytics = analytics?.analytics ?? [];
  const halfIdx = Math.floor(recentAnalytics.length / 2);
  const recentHalf = recentAnalytics.slice(0, halfIdx);
  const priorHalf = recentAnalytics.slice(halfIdx);
  const recentEng = recentHalf.reduce((s, a) => s + a.likes + a.comments + a.shares, 0);
  const priorEng = priorHalf.reduce((s, a) => s + a.likes + a.comments + a.shares, 0);
  const engagementTrend =
    priorEng > 0 ? Math.round(((recentEng - priorEng) / priorEng) * 100) : recentEng > 0 ? 100 : 0;

  const isFirstTimeUser = !isLoading && posts.length === 0 && personas.length === 0;

  return (
    <div className="space-y-6">
      <div data-testid="text-dashboard-title">
        <h1 className="text-2xl font-bold">
          {isFirstTimeUser ? "Welcome to LinkedIn Growth AI" : "Dashboard"}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {isFirstTimeUser
            ? "Let's set up your first AI persona to start creating content"
            : "Here's your content overview"}
        </p>
      </div>

      {/* Hero CTA */}
      {isFirstTimeUser ? (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 shrink-0">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-base">
                    Create your first Persona
                  </h3>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Train an AI on a creator's writing style. Then generate unlimited posts in their voice.
                  </p>
                </div>
              </div>
              <Button
                onClick={() => setLocation("/personas")}
                data-testid="button-hero-create-persona"
                className="gap-2 shrink-0"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Ready to create a new post?</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Generate on-brand LinkedIn content in seconds
                  </p>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setLocation("/quick-generate")}
                  data-testid="button-hero-quick-create"
                  className="gap-2"
                >
                  Quick Idea
                </Button>
                <Button
                  size="sm"
                  onClick={() => setLocation("/generate")}
                  data-testid="button-hero-create-post"
                  className="gap-2"
                >
                  Create Post
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stat cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <StatCard
              title="Published Posts"
              value={publishedPosts.length.toString()}
              description="vs last 30 days"
              icon={TrendingUp}
              trend={postsTrend !== 0 ? { value: Math.abs(postsTrend), isPositive: postsTrend >= 0 } : undefined}
            />
            <StatCard
              title="Active Personas"
              value={readyPersonas.length.toString()}
              description="Ready to use"
              icon={Users}
            />
            <StatCard
              title="Scheduled"
              value={scheduledPosts.length.toString()}
              description="Posts in queue"
              icon={Calendar}
            />
            <StatCard
              title="Engagement"
              value={formatEngagement(totalEngagement)}
              description="recent vs prior posts"
              icon={BarChart3}
              trend={engagementTrend !== 0 ? { value: Math.abs(engagementTrend), isPositive: engagementTrend >= 0 } : undefined}
            />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming posts */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
            <CardTitle className="text-base">Upcoming Posts</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation("/posts")}
              data-testid="button-view-all"
            >
              View All
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-3 w-3/4" />
                  </div>
                ))}
              </div>
            ) : upcomingPosts.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-8 w-8 mx-auto mb-3 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">No scheduled posts yet</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => setLocation("/generate")}
                  data-testid="button-generate-first-post"
                >
                  Generate a post
                </Button>
              </div>
            ) : (
              upcomingPosts.map((post) => {
                const persona = personas.find((p) => p.id === post.personaId);
                return (
                  <PostCard
                    key={post.id}
                    id={post.id}
                    content={post.content}
                    status={post.status as "draft" | "published" | "scheduled" | "failed"}
                    personaName={persona?.name || "Unknown"}
                    scheduledFor={
                      post.scheduledFor
                        ? new Date(post.scheduledFor).toLocaleString()
                        : undefined
                    }
                    onEdit={(id) => setLocation(`/posts?edit=${id}`)}
                    onDelete={(id) => console.log("Delete", id)}
                    onPublish={(id) => console.log("Publish", id)}
                  />
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <button
              className="w-full flex items-center gap-3 rounded-lg border border-border px-4 py-3 hover:bg-accent transition-colors text-left"
              onClick={() => setLocation("/personas")}
              data-testid="button-create-persona"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 shrink-0">
                <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-medium">Create New Persona</p>
                <p className="text-xs text-muted-foreground">Train AI on a writing style</p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground ml-auto" />
            </button>

            <button
              className="w-full flex items-center gap-3 rounded-lg border border-border px-4 py-3 hover:bg-accent transition-colors text-left"
              onClick={() => setLocation("/generate")}
              data-testid="button-generate-content"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500/10 shrink-0">
                <Sparkles className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm font-medium">Generate Content</p>
                <p className="text-xs text-muted-foreground">Create LinkedIn posts with AI</p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground ml-auto" />
            </button>

            <button
              className="w-full flex items-center gap-3 rounded-lg border border-border px-4 py-3 hover:bg-accent transition-colors text-left"
              onClick={() => setLocation("/analytics")}
              data-testid="button-view-analytics"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-500/10 shrink-0">
                <BarChart3 className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm font-medium">View Analytics</p>
                <p className="text-xs text-muted-foreground">Track your performance</p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground ml-auto" />
            </button>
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
