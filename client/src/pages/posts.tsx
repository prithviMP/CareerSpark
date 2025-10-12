import { useState } from "react";
import { PostCard } from "@/components/post-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default function Posts() {
  const [searchQuery, setSearchQuery] = useState("");

  //todo: remove mock functionality
  const mockDrafts = [
    {
      id: '1',
      content: 'The future of AI isn\'t just about technology—it\'s about how we integrate it into our daily workflows to create meaningful impact. Here are my top 3 insights from building AI products this year... 🚀',
      status: 'draft' as const,
      personaName: 'Dan Cook',
    },
    {
      id: '2',
      content: 'I\'ve been thinking a lot about product leadership lately. The key to success? Understanding that innovation starts with asking the right questions, not having all the answers.',
      status: 'draft' as const,
      personaName: 'Sarah Chen',
    },
  ];

  const mockScheduled = [
    {
      id: '3',
      content: 'Hot take: Remote work is here to stay, but the companies that win will be the ones that figure out hybrid collaboration. Here\'s what we learned...',
      status: 'scheduled' as const,
      personaName: 'Marcus Johnson',
      scheduledFor: 'Tomorrow at 9:00 AM'
    },
  ];

  const mockPublished = [
    {
      id: '4',
      content: 'Just wrapped up an amazing product launch! The biggest lesson? Ship fast, iterate faster. Here are 5 things that worked for us...',
      status: 'published' as const,
      personaName: 'Sarah Chen',
      publishedAt: '2 days ago'
    },
  ];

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

      <Tabs defaultValue="drafts" className="w-full">
        <TabsList>
          <TabsTrigger value="drafts" data-testid="tab-drafts">Drafts ({mockDrafts.length})</TabsTrigger>
          <TabsTrigger value="scheduled" data-testid="tab-scheduled">Scheduled ({mockScheduled.length})</TabsTrigger>
          <TabsTrigger value="published" data-testid="tab-published">Published ({mockPublished.length})</TabsTrigger>
        </TabsList>
        
        <TabsContent value="drafts" className="mt-6 space-y-4">
          {mockDrafts.length === 0 ? (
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
            mockDrafts.map((post) => (
              <PostCard
                key={post.id}
                {...post}
                onEdit={(id) => console.log('Edit', id)}
                onDelete={(id) => console.log('Delete', id)}
                onPublish={(id) => console.log('Publish', id)}
              />
            ))
          )}
        </TabsContent>
        
        <TabsContent value="scheduled" className="mt-6 space-y-4">
          {mockScheduled.length === 0 ? (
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
            mockScheduled.map((post) => (
              <PostCard
                key={post.id}
                {...post}
                onEdit={(id) => console.log('Edit', id)}
                onDelete={(id) => console.log('Delete', id)}
              />
            ))
          )}
        </TabsContent>
        
        <TabsContent value="published" className="mt-6 space-y-4">
          {mockPublished.length === 0 ? (
            <div className="text-center py-16">
              <img 
                src="/attached_assets/stock_images/line_art_illustratio_5425b8e4.jpg" 
                alt="No published posts" 
                className="h-40 w-40 mx-auto mb-6 object-contain opacity-60"
              />
              <h3 className="text-lg font-semibold mb-2">No published posts yet</h3>
              <p className="text-muted-foreground">Publish your first post to start growing your LinkedIn presence</p>
            </div>
          ) : (
            mockPublished.map((post) => (
              <PostCard
                key={post.id}
                {...post}
                onEdit={(id) => console.log('Edit', id)}
                onDelete={(id) => console.log('Delete', id)}
              />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
