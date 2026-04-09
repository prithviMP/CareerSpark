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
  RefreshCw,
  Plus
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export function Dashboard() {
  return (
    <div className="flex h-screen w-full bg-[#f8fafc] font-sans text-slate-900 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[220px] flex-shrink-0 bg-white flex flex-col h-full border-r border-slate-200">
        <div className="p-4 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-[#0077b5] shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="font-bold text-slate-900 text-sm tracking-tight">LinkedIn Growth AI</span>
        </div>

        <nav className="flex-1 mt-6 flex flex-col space-y-0.5 px-2">
          <NavItem icon={<LayoutDashboard className="w-4 h-4" />} label="Dashboard" active />
          <NavItem icon={<Users className="w-4 h-4" />} label="Personas" />
          <NavItem icon={<PenTool className="w-4 h-4" />} label="Generate" />
          <NavItem icon={<FileText className="w-4 h-4" />} label="Posts" />
          <NavItem icon={<BarChart2 className="w-4 h-4" />} label="Analytics" />
          <NavItem icon={<Settings className="w-4 h-4" />} label="Settings" />
        </nav>

        <div className="p-4 mt-auto border-t border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Usage</span>
            <span className="text-xs font-medium text-slate-700">18 / 50</span>
          </div>
          
          <div className="flex items-center gap-3 cursor-pointer group">
            <Avatar className="w-8 h-8 rounded-md border border-slate-200">
              <AvatarFallback className="bg-slate-100 text-slate-700 font-medium text-xs rounded-md">
                AJ
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">Alex Johnson</p>
            </div>
            <MoreHorizontal className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-y-auto">
        {/* Top Header Bar */}
        <header className="flex-shrink-0 h-14 px-6 flex items-center justify-between border-b border-slate-200 bg-white">
          <div className="flex items-center text-sm font-medium text-slate-700">
            Dashboard
          </div>
          <Button className="bg-[#0077b5] hover:bg-[#006097] text-white rounded-md h-9 px-4 font-medium transition-all gap-2">
            <Sparkles className="w-3.5 h-3.5" />
            New Post
          </Button>
        </header>

        {/* Page Content */}
        <div className="p-8 max-w-6xl w-full space-y-6">
          {/* Greeting Row */}
          <section>
            <h1 className="text-2xl font-bold text-slate-900">Good morning, Alex 👋</h1>
            <p className="text-slate-500 mt-1 text-sm">Here's your content overview for today.</p>
          </section>

          {/* Stat Cards Row */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard 
              title="Posts Published" 
              value="8" 
              icon={<CheckCircle2 className="w-5 h-5 text-[#0077b5]" />} 
              trend="↑ 12%" 
              trendUp={true} 
            />
            <StatCard 
              title="Active Personas" 
              value="3" 
              icon={<Users className="w-5 h-5 text-emerald-500" />} 
              trend="—" 
              trendNeutral={true}
            />
            <StatCard 
              title="Scheduled" 
              value="5" 
              icon={<Calendar className="w-5 h-5 text-amber-500" />} 
              trend="↑ 3" 
              trendUp={true}
            />
            <StatCard 
              title="Engagements" 
              value="2.4K" 
              icon={<TrendingUp className="w-5 h-5 text-purple-500" />} 
              trend="↑ 18%" 
              trendUp={true} 
            />
          </section>

          {/* Two Columns */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Left: Upcoming Posts (3 cols) */}
            <section className="lg:col-span-3 space-y-4">
              <Card className="border-slate-200 shadow-sm rounded-xl bg-white">
                <CardHeader className="pb-3 flex flex-row items-center justify-between">
                  <CardTitle className="text-base font-bold text-slate-900">Upcoming Posts</CardTitle>
                  <Button variant="link" className="text-sm font-medium text-[#0077b5] h-auto p-0 hover:no-underline hover:text-[#006097]">
                    View all <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  <PostItem 
                    persona="Tech Leader" 
                    personaColor="bg-blue-100 text-blue-700"
                    excerpt="The biggest mistake engineering managers make isn't technical. It's forgetting how to communicate business value to non-technical stakeholders..."
                    time="Today, 2:30 PM"
                    status="Scheduled"
                  />
                  <div className="h-[1px] bg-slate-100 w-full" />
                  <PostItem 
                    persona="SaaS Founder" 
                    personaColor="bg-emerald-100 text-emerald-700"
                    excerpt="We hit $10k MRR in 4 months. Here's the exact playbook we used to acquire our first 100 paying customers without spending a dime on ads..."
                    time="Tomorrow, 9:00 AM"
                    status="Draft"
                  />
                  <div className="h-[1px] bg-slate-100 w-full" />
                  <PostItem 
                    persona="Tech Leader" 
                    personaColor="bg-blue-100 text-blue-700"
                    excerpt="Remote work isn't dead, but the way we do it needs to evolve. 3 frameworks I use to keep my distributed team aligned and moving fast:"
                    time="Wed, 11:15 AM"
                    status="Generating"
                  />
                </CardContent>
              </Card>
            </section>

            {/* Right: Content Ideas (2 cols) */}
            <section className="lg:col-span-2 space-y-4">
              <Card className="border-slate-200 shadow-sm rounded-xl bg-white h-full">
                <CardHeader className="pb-3 flex flex-row items-center justify-between">
                  <CardTitle className="text-base font-bold text-slate-900">Content Ideas</CardTitle>
                  <Button variant="link" className="text-sm font-medium text-slate-500 h-auto p-0 hover:no-underline hover:text-slate-800 flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5" /> Refresh ideas
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  <IdeaItem topic="Leadership Lessons" />
                  <IdeaItem topic="Industry Trend Analysis" />
                  <IdeaItem topic="Productivity Framework" />
                </CardContent>
              </Card>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <div className={`flex items-center gap-2.5 px-3 py-2 cursor-pointer transition-colors relative ${
      active 
        ? "bg-blue-50 text-blue-700 font-semibold" 
        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
    }`}>
      {active && (
        <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#0077b5]" />
      )}
      <div className={`${active ? "text-[#0077b5]" : "text-slate-400"}`}>
        {icon}
      </div>
      <span className="text-sm">{label}</span>
    </div>
  );
}

function StatCard({ title, value, icon, trend, trendUp = false, trendNeutral = false }: { title: string, value: string, icon: React.ReactNode, trend: string, trendUp?: boolean, trendNeutral?: boolean }) {
  return (
    <Card className="border-slate-200 shadow-sm rounded-xl bg-white">
      <CardContent className="p-5">
        <div className="flex justify-between items-start mb-4">
          <div className="p-2 bg-slate-50 rounded-lg">
            {icon}
          </div>
          <Badge variant="secondary" className={`px-2 py-0.5 rounded-md text-xs font-semibold ${
            trendNeutral ? "bg-slate-100 text-slate-600" : 
            trendUp ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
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

function PostItem({ persona, personaColor, excerpt, time, status }: { persona: string, personaColor: string, excerpt: string, time: string, status: string }) {
  const isScheduled = status === "Scheduled";
  const isDraft = status === "Draft";
  
  return (
    <div className="group">
      <div className="flex items-start gap-3">
        <Avatar className={`w-8 h-8 rounded-full ${personaColor}`}>
          <AvatarFallback className="bg-transparent text-xs font-bold">
            {persona.split(' ').map(n => n[0]).join('')}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-slate-700">{persona}</span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-slate-500 flex items-center gap-1"><Calendar className="w-3 h-3" /> {time}</span>
            <Badge variant="outline" className={`ml-auto px-2 py-0 rounded-md text-[10px] font-medium uppercase tracking-wider ${
              isScheduled ? "bg-blue-50 text-blue-700 border-blue-200" : 
              isDraft ? "bg-slate-50 text-slate-600 border-slate-200" :
              "bg-amber-50 text-amber-700 border-amber-200"
            }`}>
              {status}
            </Badge>
          </div>
          <p className="text-slate-600 text-sm line-clamp-2 leading-relaxed pr-4">
            {excerpt}
          </p>
        </div>
      </div>
    </div>
  );
}

function IdeaItem({ topic }: { topic: string }) {
  return (
    <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:border-slate-300 transition-colors bg-slate-50/50">
      <span className="text-sm font-medium text-slate-700">{topic}</span>
      <Button size="sm" variant="ghost" className="h-7 text-xs font-medium text-[#0077b5] hover:bg-blue-50 hover:text-[#006097]">
        Use <ArrowRight className="w-3 h-3 ml-1" />
      </Button>
    </div>
  );
}
