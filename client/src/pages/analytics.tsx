import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/stat-card";
import { TrendingUp, Eye, Heart, MessageCircle, Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Analytics() {
  //todo: remove mock functionality
  const topPosts = [
    {
      id: '1',
      content: 'The future of AI isn\'t just about technology—it\'s about how we integrate it...',
      impressions: 5420,
      reactions: 342,
      comments: 28,
      shares: 15,
    },
    {
      id: '2',
      content: 'Just wrapped up an amazing product launch! The biggest lesson? Ship fast...',
      impressions: 3890,
      reactions: 256,
      comments: 19,
      shares: 8,
    },
    {
      id: '3',
      content: 'Hot take: Remote work is here to stay, but the companies that win...',
      impressions: 2760,
      reactions: 187,
      comments: 12,
      shares: 6,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-analytics-title">Analytics</h1>
        <p className="text-muted-foreground">Track your content performance</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Impressions"
          value="24.5K"
          description="Last 30 days"
          icon={Eye}
          trend={{ value: 18, isPositive: true }}
        />
        <StatCard
          title="Reactions"
          value="1.2K"
          description="Total engagement"
          icon={Heart}
          trend={{ value: 12, isPositive: true }}
        />
        <StatCard
          title="Comments"
          value="186"
          description="Active discussions"
          icon={MessageCircle}
          trend={{ value: 8, isPositive: true }}
        />
        <StatCard
          title="Shares"
          value="94"
          description="Content reach"
          icon={Share2}
          trend={{ value: 15, isPositive: true }}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top Performing Posts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topPosts.map((post, index) => (
              <div
                key={post.id}
                className="flex items-start gap-4 p-4 rounded-lg border hover-elevate"
                data-testid={`card-top-post-${post.id}`}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
                  #{index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm line-clamp-2 mb-3">{post.content}</p>
                  <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      <span>{post.impressions.toLocaleString()} views</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Heart className="h-3 w-3" />
                      <span>{post.reactions} reactions</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageCircle className="h-3 w-3" />
                      <span>{post.comments} comments</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Share2 className="h-3 w-3" />
                      <span>{post.shares} shares</span>
                    </div>
                  </div>
                </div>
                <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  High
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
