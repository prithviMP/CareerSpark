import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PostCard } from "@/components/post-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Post, Persona } from "@shared/schema";

export default function Posts() {
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  // Fetch all posts
  const { data: posts = [], isLoading } = useQuery<Post[]>({
    queryKey: ["/api/posts"],
  });

  // Fetch personas to show names
  const { data: personas = [] } = useQuery<Persona[]>({
    queryKey: ["/api/personas"],
  });

  // Delete post mutation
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

  // Publish post mutation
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

  // Schedule post mutation
  const scheduleMutation = useMutation({
    mutationFn: async ({ id, scheduledFor }: { id: string; scheduledFor: Date }) => {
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

  // Filter posts by status
  const drafts = posts.filter(p => p.status === 'draft');
  const scheduled = posts.filter(p => p.status === 'scheduled');
  const published = posts.filter(p => p.status === 'published');

  // Search filter
  const filterPosts = (postList: Post[]) => {
    if (!searchQuery) return postList;
    return postList.filter(post =>
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.topic.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const getPersonaName = (personaId: string | null) => {
    if (!personaId) return 'Unknown';
    const persona = personas.find(p => p.id === personaId);
    return persona?.name || 'Unknown';
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return 'Unknown';
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return d.toLocaleDateString();
  };

  const formatScheduledTime = (date: Date | string | null) => {
    if (!date) return 'Not scheduled';
    const d = new Date(date);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-posts-title">Posts</h1>
        <p className="text-muted-foreground">Manage your drafts, scheduled, and published posts</p>
      </div>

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

      {isLoading ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground">Loading posts...</p>
        </div>
      ) : (
        <Tabs defaultValue="drafts" className="w-full">
          <TabsList>
            <TabsTrigger value="drafts" data-testid="tab-drafts">
              Drafts ({filterPosts(drafts).length})
            </TabsTrigger>
            <TabsTrigger value="scheduled" data-testid="tab-scheduled">
              Scheduled ({filterPosts(scheduled).length})
            </TabsTrigger>
            <TabsTrigger value="published" data-testid="tab-published">
              Published ({filterPosts(published).length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="drafts" className="mt-6 space-y-4">
            {filterPosts(drafts).length === 0 ? (
              <div className="text-center py-16">
                <img 
                  src="/attached_assets/stock_images/line_art_illustratio_67c3c913.jpg" 
                  alt="No drafts" 
                  className="h-40 w-40 mx-auto mb-6 object-contain opacity-60"
                />
                <h3 className="text-lg font-semibold mb-2">No drafts yet</h3>
                <p className="text-muted-foreground">Generate your first post to get started</p>
              </div>
            ) : (
              filterPosts(drafts).map((post) => (
                <PostCard
                  key={post.id}
                  id={post.id}
                  content={post.content}
                  status={post.status as 'draft'}
                  personaName={getPersonaName(post.personaId)}
                  onEdit={(id) => console.log('Edit', id)}
                  onDelete={(id) => deleteMutation.mutate(id)}
                  onPublish={(id) => publishMutation.mutate(id)}
                  onSchedule={(id, date, time) => {
                    const [hours, minutes] = time.split(':');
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
              <div className="text-center py-16">
                <img 
                  src="/attached_assets/stock_images/line_art_illustratio_67c3c913.jpg" 
                  alt="No scheduled posts" 
                  className="h-40 w-40 mx-auto mb-6 object-contain opacity-60"
                />
                <h3 className="text-lg font-semibold mb-2">No scheduled posts</h3>
                <p className="text-muted-foreground">Schedule posts to publish at optimal times</p>
              </div>
            ) : (
              filterPosts(scheduled).map((post) => (
                <PostCard
                  key={post.id}
                  id={post.id}
                  content={post.content}
                  status={post.status as 'scheduled'}
                  personaName={getPersonaName(post.personaId)}
                  scheduledFor={formatScheduledTime(post.scheduledFor)}
                  onEdit={(id) => console.log('Edit', id)}
                  onDelete={(id) => deleteMutation.mutate(id)}
                  onSchedule={(id, date, time) => {
                    const [hours, minutes] = time.split(':');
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
              <div className="text-center py-16">
                <img 
                  src="/attached_assets/stock_images/line_art_illustratio_67c3c913.jpg" 
                  alt="No published posts" 
                  className="h-40 w-40 mx-auto mb-6 object-contain opacity-60"
                />
                <h3 className="text-lg font-semibold mb-2">No published posts</h3>
                <p className="text-muted-foreground">Publish your first post to see it here</p>
              </div>
            ) : (
              filterPosts(published).map((post) => (
                <PostCard
                  key={post.id}
                  id={post.id}
                  content={post.content}
                  status={post.status as 'published'}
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
