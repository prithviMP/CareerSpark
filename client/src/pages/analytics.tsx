import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Eye, ThumbsUp, MessageCircle, Share2 } from "lucide-react";
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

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

export default function Analytics() {
  // Fetch analytics data
  const { data: analyticsData, isLoading } = useQuery<AnalyticsData>({
    queryKey: ["/api/analytics"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-analytics-title">Analytics</h1>
          <p className="text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    );
  }

  const totals = analyticsData?.totals || { views: 0, likes: 0, comments: 0, shares: 0 };
  const avgEngagement = analyticsData?.avgEngagement || '0.0';
  const postCount = analyticsData?.postCount || 0;

  // Prepare chart data
  const engagementData = analyticsData?.analytics.slice(0, 7).map((item, index) => ({
    name: `Post ${index + 1}`,
    engagement: item.engagementRate / 100,
    views: item.views,
    likes: item.likes,
  })) || [];

  const statsData = [
    { name: 'Views', value: totals.views, icon: Eye, color: 'text-blue-600' },
    { name: 'Likes', value: totals.likes, icon: ThumbsUp, color: 'text-green-600' },
    { name: 'Comments', value: totals.comments, icon: MessageCircle, color: 'text-purple-600' },
    { name: 'Shares', value: totals.shares, icon: Share2, color: 'text-orange-600' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-analytics-title">Analytics</h1>
        <p className="text-muted-foreground">Track your LinkedIn performance</p>
      </div>

      {postCount === 0 ? (
        <div className="text-center py-16">
          <img 
            src="/attached_assets/stock_images/abstract_line_art_il_b0cb0caa.jpg" 
            alt="No analytics" 
            className="h-48 w-48 mx-auto mb-6 object-contain opacity-70"
          />
          <h3 className="text-lg font-semibold mb-2">No analytics yet</h3>
          <p className="text-muted-foreground">Publish posts to see analytics data</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {statsData.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.name}>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{stat.name}</CardTitle>
                    <Icon className={`h-4 w-4 ${stat.color}`} />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold" data-testid={`stat-${stat.name.toLowerCase()}`}>
                      {stat.value.toLocaleString()}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Total {stat.name.toLowerCase()}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Engagement Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-1" data-testid="text-avg-engagement">
                {avgEngagement}%
              </div>
              <p className="text-sm text-muted-foreground mb-6">Average engagement across all posts</p>
              
              {engagementData.length > 0 && (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={engagementData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="engagement" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Posts</CardTitle>
              </CardHeader>
              <CardContent>
                {engagementData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={engagementData.slice(0, 5)}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="likes" fill="hsl(var(--primary))" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-center text-muted-foreground py-8">No data available</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Post Reach</CardTitle>
              </CardHeader>
              <CardContent>
                {engagementData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={engagementData.slice(0, 5)}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="views" fill="hsl(var(--chart-1))" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-center text-muted-foreground py-8">No data available</p>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
