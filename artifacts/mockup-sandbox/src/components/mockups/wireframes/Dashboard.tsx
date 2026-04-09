import React from "react";
import { 
  Sparkles, 
  LayoutDashboard, 
  Users, 
  PenTool, 
  Lightbulb, 
  FileText, 
  BarChart2, 
  Settings, 
  MoreHorizontal, 
  Calendar,
  TrendingUp,
  CheckCircle2,
  Clock,
  ArrowRight,
  Zap
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export function Dashboard() {
  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[240px] flex-shrink-0 bg-slate-900 text-slate-300 flex flex-col h-full border-r border-slate-800">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white shrink-0 shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="font-bold text-white text-sm tracking-wide">LinkedIn Growth AI</span>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto mt-4">
          <NavItem icon={<LayoutDashboard className="w-4 h-4" />} label="Dashboard" active />
          <NavItem icon={<Users className="w-4 h-4" />} label="Personas" />
          <NavItem icon={<PenTool className="w-4 h-4" />} label="Generate" />
          <NavItem icon={<Lightbulb className="w-4 h-4" />} label="Quick Idea" />
          <NavItem icon={<FileText className="w-4 h-4" />} label="Posts" />
          <NavItem icon={<BarChart2 className="w-4 h-4" />} label="Analytics" />
          <NavItem icon={<Settings className="w-4 h-4" />} label="Settings" />
        </nav>

        <div className="p-4 mt-auto">
          <div className="bg-slate-800/50 rounded-xl p-4 mb-4 border border-slate-700/50">
            <div className="flex justify-between items-end mb-2">
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Credits</span>
              <span className="text-xs font-semibold text-white">180/500</span>
            </div>
            <Progress value={36} className="h-1.5 bg-slate-700 [&>div]:bg-indigo-500" />
            <p className="text-[10px] text-slate-500 mt-2">posts generated this month</p>
          </div>

          <div className="flex items-center gap-3 hover:bg-slate-800 p-2 rounded-lg cursor-pointer transition-colors group">
            <Avatar className="w-9 h-9 border-2 border-slate-800 group-hover:border-slate-700">
              <AvatarFallback className="bg-gradient-to-tr from-indigo-500 to-purple-500 text-white font-semibold text-sm">
                AJ
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">Alex Johnson</p>
            </div>
            <MoreHorizontal className="w-4 h-4 text-slate-500 group-hover:text-slate-300" />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-y-auto">
        {/* Top Bar */}
        <header className="flex-shrink-0 px-8 py-5 flex items-center justify-between border-b border-slate-200/60 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-2 text-slate-600">
            <h2 className="text-sm font-medium">Good morning, Alex <span className="text-xl inline-block ml-1 animate-wave origin-bottom-right">👋</span></h2>
          </div>
          <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-5 h-10 font-medium transition-all shadow-sm shadow-indigo-600/20 active:scale-95 gap-2">
            <Sparkles className="w-4 h-4" />
            Quick Create
          </Button>
        </header>

        <div className="p-8 max-w-6xl mx-auto w-full space-y-8 pb-20">
          {/* Hero */}
          <section>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">What will you create today?</h1>
            <p className="text-slate-500 mt-2 text-base">Your AI content studio is ready.</p>
          </section>

          {/* Stats Row */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard 
              title="Published" 
              value="8" 
              icon={<CheckCircle2 className="w-5 h-5 text-emerald-500" />} 
              trend="+2" 
              trendUp={true} 
            />
            <StatCard 
              title="Personas" 
              value="3" 
              icon={<Users className="w-5 h-5 text-indigo-500" />} 
              trend="+1" 
              trendUp={true} 
            />
            <StatCard 
              title="Scheduled" 
              value="5" 
              icon={<Calendar className="w-5 h-5 text-blue-500" />} 
              trend="Steady" 
              trendNeutral={true}
            />
            <StatCard 
              title="Engagements" 
              value="2.4K" 
              icon={<TrendingUp className="w-5 h-5 text-purple-500" />} 
              trend="+12%" 
              trendUp={true} 
            />
          </section>

          {/* Two Columns */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
            {/* Left: Upcoming Posts */}
            <section className="lg:col-span-3 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-bold text-slate-900">Upcoming Posts</h3>
                <Button variant="ghost" className="text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 h-8 px-3">
                  View All
                </Button>
              </div>
              <div className="space-y-3">
                <PostCard 
                  persona="Tech Leader" 
                  excerpt="The biggest mistake engineering managers make isn't technical. It's forgetting how to communicate business value to non-technical stakeholders..."
                  time="Today, 2:30 PM"
                  status="Scheduled"
                />
                <PostCard 
                  persona="SaaS Founder" 
                  excerpt="We hit $10k MRR in 4 months. Here's the exact playbook we used to acquire our first 100 paying customers without spending a dime on ads..."
                  time="Tomorrow, 9:00 AM"
                  status="Draft"
                />
                <PostCard 
                  persona="Tech Leader" 
                  excerpt="Remote work isn't dead, but the way we do it needs to evolve. 3 frameworks I use to keep my distributed team aligned and moving fast:"
                  time="Wed, 11:15 AM"
                  status="Generating"
                />
              </div>
            </section>

            {/* Right: Today's Ideas */}
            <section className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-bold text-slate-900">Today's Ideas</h3>
                <Button size="icon" variant="outline" className="w-8 h-8 rounded-full bg-white border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-300">
                  <Sparkles className="w-4 h-4" />
                </Button>
              </div>
              <div className="space-y-3">
                <IdeaCard 
                  topic="Leadership Lessons" 
                  description="Share a story about a time you failed as a leader and what you learned from it."
                />
                <IdeaCard 
                  topic="Industry Trend" 
                  description="Analyze the recent shift in AI adoption within enterprise software companies."
                />
                <IdeaCard 
                  topic="Productivity Hack" 
                  description="Detail your morning routine or workspace setup that helps you get into deep work."
                />
              </div>
            </section>
          </div>
        </div>
      </main>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes wave {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(15deg); }
          50% { transform: rotate(-5deg); }
          75% { transform: rotate(10deg); }
        }
        .animate-wave {
          animation: wave 1.5s ease-in-out infinite;
          display: inline-block;
        }
      `}} />
    </div>
  );
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <div className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-200 group ${
      active 
        ? "bg-indigo-500/10 text-indigo-400" 
        : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
    }`}>
      <div className={`${active ? "text-indigo-400" : "text-slate-500 group-hover:text-slate-300"}`}>
        {icon}
      </div>
      <span className={`text-sm font-medium ${active ? "font-semibold" : ""}`}>{label}</span>
      {active && (
        <div className="ml-auto w-1 h-4 bg-indigo-500 rounded-full" />
      )}
    </div>
  );
}

function StatCard({ title, value, icon, trend, trendUp = false, trendNeutral = false }: { title: string, value: string, icon: React.ReactNode, trend: string, trendUp?: boolean, trendNeutral?: boolean }) {
  return (
    <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow rounded-2xl bg-white">
      <CardContent className="p-5">
        <div className="flex justify-between items-start mb-4">
          <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
            {icon}
          </div>
          <Badge variant="secondary" className={`px-2 py-0.5 rounded-md text-xs font-semibold ${
            trendNeutral ? "bg-slate-100 text-slate-600 hover:bg-slate-100" : 
            trendUp ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-50" : "bg-red-50 text-red-600 hover:bg-red-50"
          }`}>
            {trend}
          </Badge>
        </div>
        <div>
          <h4 className="text-slate-500 text-sm font-medium mb-1">{title}</h4>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function PostCard({ persona, excerpt, time, status }: { persona: string, excerpt: string, time: string, status: string }) {
  const isScheduled = status === "Scheduled";
  const isDraft = status === "Draft";
  
  return (
    <Card className="border-slate-200 shadow-sm hover:border-indigo-200 transition-colors group cursor-pointer rounded-2xl bg-white">
      <CardContent className="p-5">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-2">
            <Avatar className="w-6 h-6 rounded-full bg-indigo-100">
              <AvatarFallback className="text-indigo-600 text-xs font-bold bg-transparent">
                {persona.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm font-semibold text-slate-700">{persona}</span>
          </div>
          <Badge variant="outline" className={`px-2.5 py-0.5 rounded-full text-xs font-medium flex items-center gap-1.5 ${
            isScheduled ? "bg-blue-50 text-blue-700 border-blue-100" : 
            isDraft ? "bg-slate-100 text-slate-600 border-slate-200" :
            "bg-purple-50 text-purple-700 border-purple-100"
          }`}>
            {isScheduled ? <Clock className="w-3 h-3" /> : null}
            {status}
          </Badge>
        </div>
        <p className="text-slate-600 text-sm mb-4 line-clamp-2 leading-relaxed">
          {excerpt}
        </p>
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500 font-medium flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {time}
          </span>
          <span className="text-indigo-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
            Edit <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function IdeaCard({ topic, description }: { topic: string, description: string }) {
  return (
    <Card className="border-slate-200 shadow-sm hover:border-indigo-200 transition-all hover:shadow-md group cursor-pointer rounded-2xl bg-white">
      <CardContent className="p-5">
        <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2 text-sm">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          {topic}
        </h4>
        <p className="text-sm text-slate-500 mb-4 line-clamp-2 leading-relaxed">
          {description}
        </p>
        <span className="text-sm font-semibold text-indigo-600 flex items-center gap-1 group-hover:gap-2 transition-all">
          Use Idea <ArrowRight className="w-4 h-4" />
        </span>
      </CardContent>
    </Card>
  );
}
