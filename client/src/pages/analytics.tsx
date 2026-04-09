import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { TrendingUp, Eye, ThumbsUp, MessageCircle, Share2, BarChart3, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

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

const statsConfig = [
  { name: "Views", key: "views" as const, icon: Eye, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-500/10" },
  { name: "Likes", key: "likes" as const, icon: ThumbsUp, color: "text-green-600 dark:text-green-400", bg: "bg-green-500/10" },
  { name: "Comments", key: "comments" as const, icon: MessageCircle, color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-500/10" },
  { name: "Shares", key: "shares" as const, icon: Share2, color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-500/10" },
];

function StatsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i}>
          <div className="p-6 space-y-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-8 w-8 rounded-lg" />
            </div>
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-3 w-24" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export default function Analytics() {
  const [, setLocation] = useLocation();
  const { data: analyticsData, isLoading } = useQuery<AnalyticsData>({
    queryKey: ["/api/analytics"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-analytics-title">Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">Track your LinkedIn performance</p>
        </div>
        <StatsSkeleton />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2].map((i) => (
            <Card key={i} className="col-span-2">
              <div className="p-6 space-y-4">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-64 w-full" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const totals = analyticsData?.totals || { views: 0, likes: 0, comments: 0, shares: 0 };
  const avgEngagement = analyticsData?.avgEngagement || "0.0";
  const postCount = analyticsData?.postCount || 0;

  const engagementData =
    analyticsData?.analytics.slice(0, 7).map((item, index) => ({
      name: `Post ${index + 1}`,
      engagement: parseFloat((item.engagementRate / 100).toFixed(2)),
      views: item.views,
      likes: item.likes,
    })) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-analytics-title">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">Track your LinkedIn performance</p>
      </div>

      {postCount === 0 ? (
        <div className="text-center py-20">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mx-auto mb-4">
            <BarChart3 className="h-8 w-8 text-muted-foreground/60" />
          </div>
          <h3 className="text-base font-semibold mb-2">No analytics yet</h3>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto mb-6">
            Publish LinkedIn posts to start tracking your engagement and reach
          </p>
          <Button onClick={() => setLocation("/generate")} data-testid="button-analytics-cta" className="gap-2">
            Create Your First Post
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <>
          {/* Metric cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {statsConfig.map((stat) => {
              const Icon = stat.icon;
              const value = totals[stat.key];
              return (
                <Card key={stat.name}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-medium text-muted-foreground">{stat.name}</p>
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${stat.bg}`}>
                        <Icon className={`h-4 w-4 ${stat.color}`} />
                      </div>
                    </div>
                    <div
                      className="text-2xl font-bold"
                      data-testid={`stat-${stat.name.toLowerCase()}`}
                    >
                      {value.toLocaleString()}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Total {stat.name.toLowerCase()}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Engagement rate */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Engagement Rate Over Time</CardTitle>
                <div className="flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-semibold" data-testid="text-avg-engagement">
                    {avgEngagement}% avg
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {engagementData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={engagementData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "6px",
                        fontSize: "12px",
                      }}
                      formatter={(value: number) => [`${value}%`, "Engagement"]}
                    />
                    <Line
                      type="monotone"
                      dataKey="engagement"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      dot={{ r: 4, fill: "hsl(var(--primary))" }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground py-8 text-sm">
                  No data available yet
                </p>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Top performing posts */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Top Posts by Likes</CardTitle>
              </CardHeader>
              <CardContent>
                {engagementData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={engagementData.slice(0, 5)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          background: "hsl(var(--popover))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar
                        dataKey="likes"
                        fill="hsl(var(--primary))"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-center text-muted-foreground py-8 text-sm">
                    No data available
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Post reach */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Post Reach (Views)</CardTitle>
              </CardHeader>
              <CardContent>
                {engagementData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={engagementData.slice(0, 5)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          background: "hsl(var(--popover))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar
                        dataKey="views"
                        fill="hsl(var(--chart-1))"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-center text-muted-foreground py-8 text-sm">
                    No data available
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
