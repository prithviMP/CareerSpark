import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  LayoutDashboard, 
  Users, 
  PenTool, 
  Lightbulb, 
  FileText, 
  BarChart2, 
  Settings, 
  Plus,
  TrendingUp,
  Clock,
  ArrowRight,
  MessageSquare,
  Zap
} from "lucide-react";

export function Dashboard() {
  return (
    <div className="flex h-screen w-full bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col hidden md:flex">
        <div className="p-6">
          <div className="flex items-center gap-2 font-bold text-lg text-slate-800">
            <div className="w-8 h-8 bg-slate-800 rounded-md flex items-center justify-center">
              <span className="text-white text-sm">in</span>
            </div>
            Growth AI
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          <a href="#" className="flex items-center gap-3 px-3 py-2 bg-slate-100 text-slate-900 rounded-md font-medium text-sm">
            <LayoutDashboard className="w-4 h-4" />
            Dashboard
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-md font-medium text-sm">
            <Users className="w-4 h-4" />
            Personas
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-md font-medium text-sm">
            <PenTool className="w-4 h-4" />
            Generate
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-md font-medium text-sm">
            <Zap className="w-4 h-4" />
            Quick Idea
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-md font-medium text-sm">
            <FileText className="w-4 h-4" />
            Posts
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-md font-medium text-sm">
            <BarChart2 className="w-4 h-4" />
            Analytics
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-md font-medium text-sm">
            <Settings className="w-4 h-4" />
            Settings
          </a>
        </nav>

        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center gap-3">
            <Avatar className="w-9 h-9 border border-slate-200">
              <AvatarFallback className="bg-slate-100 text-slate-600">AJ</AvatarFallback>
            </Avatar>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium text-slate-900 truncate">Alex Johnson</p>
              <p className="text-xs text-slate-500 truncate">Pro Plan</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
              <p className="text-sm text-slate-500 mt-1">Welcome back, Alex. Here's your LinkedIn overview.</p>
            </div>
            <Button className="bg-slate-900 text-white hover:bg-slate-800">
              <Plus className="w-4 h-4 mr-2" />
              Quick Create
            </Button>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="shadow-sm border-slate-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="p-2 bg-slate-100 rounded-md">
                    <FileText className="w-4 h-4 text-slate-600" />
                  </div>
                  <span className="flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    12%
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-medium text-slate-500">Posts Published</p>
                  <h3 className="text-2xl font-bold text-slate-900 mt-1">8</h3>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border-slate-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="p-2 bg-slate-100 rounded-md">
                    <Users className="w-4 h-4 text-slate-600" />
                  </div>
                  <span className="flex items-center text-xs font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded-full">
                    Stable
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-medium text-slate-500">Active Personas</p>
                  <h3 className="text-2xl font-bold text-slate-900 mt-1">3</h3>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border-slate-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="p-2 bg-slate-100 rounded-md">
                    <Clock className="w-4 h-4 text-slate-600" />
                  </div>
                  <span className="flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    2
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-medium text-slate-500">Scheduled</p>
                  <h3 className="text-2xl font-bold text-slate-900 mt-1">5</h3>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border-slate-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="p-2 bg-slate-100 rounded-md">
                    <BarChart2 className="w-4 h-4 text-slate-600" />
                  </div>
                  <span className="flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    24%
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-medium text-slate-500">Engagement</p>
                  <h3 className="text-2xl font-bold text-slate-900 mt-1">2.4K</h3>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Two Columns */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Upcoming Posts */}
            <Card className="lg:col-span-2 shadow-sm border-slate-200">
              <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-100">
                <CardTitle className="text-lg font-semibold text-slate-900">Upcoming Posts</CardTitle>
                <Button variant="ghost" size="sm" className="text-slate-500 text-xs">View All</Button>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-100">
                  {[
                    { persona: "Tech Leader", time: "Today, 10:00 AM", excerpt: "The future of AI in software engineering isn't about replacing developers..." },
                    { persona: "Startup Founder", time: "Tomorrow, 8:30 AM", excerpt: "3 lessons I learned from my first failed startup that they don't teach you..." },
                    { persona: "Growth Hacker", time: "Oct 28, 1:15 PM", excerpt: "Stop focusing on top-of-funnel acquisition if your churn rate is above 5%..." }
                  ].map((post, i) => (
                    <div key={i} className="p-4 flex gap-4 hover:bg-slate-50 transition-colors">
                      <Avatar className="w-10 h-10 border border-slate-200 mt-1">
                        <AvatarFallback className="bg-slate-100 text-slate-600 text-xs">{post.persona.substring(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-slate-900">{post.persona}</p>
                          <div className="flex items-center text-xs text-slate-500">
                            <Clock className="w-3 h-3 mr-1" />
                            {post.time}
                          </div>
                        </div>
                        <p className="text-sm text-slate-600 line-clamp-2">{post.excerpt}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="shadow-sm border-slate-200">
              <CardHeader className="pb-2 border-b border-slate-100">
                <CardTitle className="text-lg font-semibold text-slate-900">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                <Button variant="outline" className="w-full justify-start h-auto py-3 px-4 border-slate-200 hover:bg-slate-50">
                  <Users className="w-4 h-4 mr-3 text-slate-500" />
                  <div className="text-left">
                    <p className="text-sm font-medium text-slate-900">Create New Persona</p>
                    <p className="text-xs text-slate-500">Define a new writing style</p>
                  </div>
                </Button>
                
                <Button variant="outline" className="w-full justify-start h-auto py-3 px-4 border-slate-200 hover:bg-slate-50">
                  <PenTool className="w-4 h-4 mr-3 text-slate-500" />
                  <div className="text-left">
                    <p className="text-sm font-medium text-slate-900">Generate Content</p>
                    <p className="text-xs text-slate-500">Write a post with AI</p>
                  </div>
                </Button>
                
                <Button variant="outline" className="w-full justify-start h-auto py-3 px-4 border-slate-200 hover:bg-slate-50">
                  <BarChart2 className="w-4 h-4 mr-3 text-slate-500" />
                  <div className="text-left">
                    <p className="text-sm font-medium text-slate-900">View Analytics</p>
                    <p className="text-xs text-slate-500">Check your performance</p>
                  </div>
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Bottom Card */}
          <Card className="shadow-sm border-slate-200">
            <CardHeader className="pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-500" />
                <CardTitle className="text-lg font-semibold text-slate-900">Content Ideas for Today</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-100">
                {[
                  { topic: "Industry Trends", detail: "How remote work is shifting engineering team dynamics in 2024." },
                  { topic: "Personal Experience", detail: "A technical challenge you recently overcame and the key takeaway." },
                  { topic: "Contrarian Take", detail: "Why 'moving fast and breaking things' is terrible advice for modern SaaS." }
                ].map((idea, i) => (
                  <div key={i} className="p-6 space-y-4">
                    <div>
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{idea.topic}</span>
                      <p className="text-sm text-slate-900 mt-2 font-medium leading-relaxed">{idea.detail}</p>
                    </div>
                    <Button variant="secondary" size="sm" className="w-full bg-slate-100 text-slate-900 hover:bg-slate-200">
                      Use Idea
                      <ArrowRight className="w-3 h-3 ml-2" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

        </div>
      </main>
    </div>
  );
}
