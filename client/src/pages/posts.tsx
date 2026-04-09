import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PostCard } from "@/components/post-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, FileText, Calendar, CheckCircle2, Sparkles, type LucideIcon } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import type { Post, Persona } from "@shared/schema";

function PostSkeleton() {
  return (
    <Card>
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Skeleton className="h-7 w-7 rounded-full" />
            <Skeleton className="h-4 w-24" />
          </div>
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="h-24 w-full" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-20" />
        </div>
      </div>
    </Card>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  ctaLabel,
  onCta,
  testId,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  ctaLabel?: string;
  onCta?: () => void;
  testId?: string;
}) {
  return (
    <div className="text-center py-20">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mx-auto mb-4">
        <Icon className="h-8 w-8 text-muted-foreground/60" />
      </div>
      <h3 className="text-base font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-6 max-w-xs mx-auto">{description}</p>
      {ctaLabel && onCta && (
        <Button onClick={onCta} data-testid={testId} className="gap-2">
          <Sparkles className="h-4 w-4" />
          {ctaLabel}
        </Button>
      )}
    </div>
  );
}

export default function Posts() {
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: posts = [], isLoading } = useQuery<Post[]>({
    queryKey: ["/api/posts"],
  });

  const { data: personas = [] } = useQuery<Persona[]>({
    queryKey: ["/api/personas"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/posts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({
        title: "Post deleted",
        description: "The post has been removed successfully",
      });
    },
  });

  const publishMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("POST", `/api/posts/${id}/publish`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({
        title: "Post published!",
        description: "Your post is now live on LinkedIn",
      });
    },
  });

  const scheduleMutation = useMutation({
    mutationFn: async ({
      id,
      scheduledFor,
    }: {
      id: string;
      scheduledFor: Date;
    }) => {
      await apiRequest("PUT", `/api/posts/${id}/schedule`, { scheduledFor });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({
        title: "Post scheduled!",
        description: "Your post will be published at the scheduled time",
      });
    },
  });

  const drafts = posts.filter((p) => p.status === "draft");
  const scheduled = posts.filter((p) => p.status === "scheduled");
  const published = posts.filter((p) => p.status === "published");

  const filterPosts = (postList: Post[]) => {
    if (!searchQuery) return postList;
    return postList.filter(
      (post) =>
        post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.topic.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const getPersonaName = (personaId: string | null) => {
    if (!personaId) return "Unknown";
    const persona = personas.find((p) => p.id === personaId);
    return persona?.name || "Unknown";
  };

  const formatScheduledTime = (date: Date | string | null) => {
    if (!date) return "Not scheduled";
    const d = new Date(date);
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "Unknown";
    const d = new Date(date);
    const now = new Date();
    const diffDays = Math.floor(
      (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return d.toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-posts-title">
          Posts
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your drafts, scheduled, and published posts
        </p>
      </div>

      {!isLoading && posts.length > 0 && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search posts..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="input-search-posts"
          />
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          <PostSkeleton />
          <PostSkeleton />
          <PostSkeleton />
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No posts yet"
          description="Generate your first LinkedIn post to see it here"
          ctaLabel="Generate Content"
          onCta={() => setLocation("/generate")}
          testId="button-generate-first-post"
        />
      ) : (
        <Tabs defaultValue="drafts" className="w-full">
          <TabsList>
            <TabsTrigger value="drafts" data-testid="tab-drafts">
              <FileText className="h-3.5 w-3.5 mr-1.5" />
              Drafts ({filterPosts(drafts).length})
            </TabsTrigger>
            <TabsTrigger value="scheduled" data-testid="tab-scheduled">
              <Calendar className="h-3.5 w-3.5 mr-1.5" />
              Scheduled ({filterPosts(scheduled).length})
            </TabsTrigger>
            <TabsTrigger value="published" data-testid="tab-published">
              <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
              Published ({filterPosts(published).length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="drafts" className="mt-6 space-y-4">
            {filterPosts(drafts).length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No drafts yet"
                description="Generated posts that haven't been published will appear here"
                ctaLabel="Generate Content"
                onCta={() => setLocation("/generate")}
                testId="button-generate-draft"
              />
            ) : (
              filterPosts(drafts).map((post) => (
                <PostCard
                  key={post.id}
                  id={post.id}
                  content={post.content}
                  status={post.status as "draft"}
                  personaName={getPersonaName(post.personaId)}
                  onEdit={(id) => console.log("Edit", id)}
                  onDelete={(id) => deleteMutation.mutate(id)}
                  onPublish={(id) => publishMutation.mutate(id)}
                  onSchedule={(id, date, time) => {
                    const [hours, minutes] = time.split(":");
                    const scheduledDate = new Date(date);
                    scheduledDate.setHours(parseInt(hours), parseInt(minutes));
                    scheduleMutation.mutate({ id, scheduledFor: scheduledDate });
                  }}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="scheduled" className="mt-6 space-y-4">
            {filterPosts(scheduled).length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No scheduled posts"
                description="Schedule a draft post to publish it at the best time for engagement"
                ctaLabel="Create a Post"
                onCta={() => setLocation("/generate")}
              />
            ) : (
              filterPosts(scheduled).map((post) => (
                <PostCard
                  key={post.id}
                  id={post.id}
                  content={post.content}
                  status={post.status as "scheduled"}
                  personaName={getPersonaName(post.personaId)}
                  scheduledFor={formatScheduledTime(post.scheduledFor)}
                  onEdit={(id) => console.log("Edit", id)}
                  onDelete={(id) => deleteMutation.mutate(id)}
                  onSchedule={(id, date, time) => {
                    const [hours, minutes] = time.split(":");
                    const scheduledDate = new Date(date);
                    scheduledDate.setHours(parseInt(hours), parseInt(minutes));
                    scheduleMutation.mutate({ id, scheduledFor: scheduledDate });
                  }}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="published" className="mt-6 space-y-4">
            {filterPosts(published).length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="No published posts"
                description="Publish a draft to start growing your LinkedIn presence"
                ctaLabel="Generate Content"
                onCta={() => setLocation("/generate")}
              />
            ) : (
              filterPosts(published).map((post) => (
                <PostCard
                  key={post.id}
                  id={post.id}
                  content={post.content}
                  status={post.status as "published"}
                  personaName={getPersonaName(post.personaId)}
                  publishedAt={formatDate(post.publishedAt)}
                  onDelete={(id) => deleteMutation.mutate(id)}
                />
              ))
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
