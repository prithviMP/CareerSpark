import React, { useState } from "react";
import { 
  Sparkles, 
  LayoutDashboard, 
  Users, 
  Send, 
  Settings, 
  Plus, 
  ChevronRight, 
  Pencil, 
  MoreHorizontal,
  MessageSquare
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export function Posts() {
  const [activeTab, setActiveTab] = useState("scheduled");

  return (
    <div className="flex h-screen w-full bg-[#f8fafc] font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[220px] flex-shrink-0 bg-white border-r border-slate-200 flex flex-col z-10">
        <div className="h-14 flex items-center px-4 border-b border-transparent">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <div className="w-6 h-6 rounded bg-[#0077b5] flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            LinkedIn Growth AI
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <SidebarItem icon={<LayoutDashboard className="w-4 h-4" />} label="Dashboard" />
          <SidebarItem icon={<Sparkles className="w-4 h-4" />} label="Generate" />
          <SidebarItem icon={<Users className="w-4 h-4" />} label="Personas" />
          <SidebarItem icon={<Send className="w-4 h-4" />} label="Posts" active />
          <SidebarItem icon={<Settings className="w-4 h-4" />} label="Settings" />
        </nav>

        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <Avatar className="w-8 h-8">
              <AvatarImage src="https://github.com/shadcn.png" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">Jane Doe</p>
            </div>
          </div>
          <div className="bg-slate-50 rounded-md p-2 flex justify-between items-center border border-slate-100">
            <span className="text-xs text-slate-500 font-medium">Usage</span>
            <span className="text-xs font-semibold text-slate-700">12 / 50 posts</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Header */}
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0 z-10">
          <div className="flex items-center text-sm text-slate-600">
            <span className="hover:text-slate-900 cursor-pointer">My Content</span>
            <ChevronRight className="w-4 h-4 mx-1 text-slate-400" />
            <span className="text-slate-900 font-medium">Posts</span>
          </div>
          <button className="bg-[#0077b5] hover:bg-[#006097] text-white px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-1.5 transition-colors">
            <Plus className="w-4 h-4" />
            New Post
          </button>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-4xl mx-auto">
            
            {/* Page Header */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-slate-900 text-left">Content Queue</h1>
              <p className="text-slate-500 mt-1 text-left">5 posts scheduled for this week</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-0 border-b border-slate-200 mb-6">
              <Tab 
                label="Drafts" 
                count={2} 
                active={activeTab === "drafts"} 
                onClick={() => setActiveTab("drafts")} 
              />
              <Tab 
                label="Scheduled" 
                count={5} 
                active={activeTab === "scheduled"} 
                onClick={() => setActiveTab("scheduled")} 
              />
              <Tab 
                label="Published" 
                count={12} 
                active={activeTab === "published"} 
                onClick={() => setActiveTab("published")} 
              />
            </div>

            {/* Scheduled Posts List */}
            <div className="space-y-3 relative">
              {/* Timeline Line */}
              <div className="absolute left-[48px] top-4 bottom-4 w-px bg-slate-200 z-0 hidden sm:block"></div>

              <PostCard 
                day="Tomorrow" 
                time="9:00 AM" 
                persona="Marketing Mike" 
                personaInitials="MM"
                personaColor="bg-amber-100 text-amber-700"
                content="The biggest mistake B2B SaaS founders make? Trying to sell features instead of outcomes. 🛑\n\nYour customers don't care about your new AI integration. They care about saving 5 hours a week so they can go home early."
                type="Thought Leadership"
              />
              
              <PostCard 
                day="Apr 12" 
                time="11:30 AM" 
                persona="CEO Voice" 
                personaInitials="CV"
                personaColor="bg-blue-100 text-blue-700"
                content="I'm excited to announce that we've just closed our Series A! 🎉\n\nWhen we started this journey 3 years ago in a tiny apartment, I never imagined we'd be serving over 10,000 customers today. Here are 3 things I learned along the way..."
                type="Company News"
              />

              <PostCard 
                day="Apr 14" 
                time="8:45 AM" 
                persona="Tech Sarah" 
                personaInitials="TS"
                personaColor="bg-emerald-100 text-emerald-700"
                content="React 19 is going to change how we build frontend applications. The new compiler alone is worth the upgrade.\n\nWe spent the weekend migrating our internal dashboard, and the performance gains are ridiculous. Here's our exact migration process:"
                type="Technical Insight"
              />

              <PostCard 
                day="Apr 16" 
                time="2:00 PM" 
                persona="Marketing Mike" 
                personaInitials="MM"
                personaColor="bg-amber-100 text-amber-700"
                content="Stop starting your cold emails with 'Hope you're doing well.' It's taking up valuable preview text space on mobile.\n\nInstead, try leading with an observation about their recent company news. We A/B tested this and saw a 42% increase in open rates."
                type="Actionable Tip"
              />

               <PostCard 
                day="Apr 18" 
                time="10:15 AM" 
                persona="CEO Voice" 
                personaInitials="CV"
                personaColor="bg-blue-100 text-blue-700"
                content="Hiring is broken.\n\nWe spend 40 hours interviewing candidates for technical skills, but almost zero time validating if they actually align with our core values. We just completely revamped our hiring process. Here is what we changed:"
                type="Thought Leadership"
              />
            </div>

            {/* Load More */}
            <div className="mt-8 text-center flex flex-col items-center justify-center">
              <button className="text-[#0077b5] font-medium text-sm hover:underline">
                Load more
              </button>
              <p className="text-xs text-slate-500 mt-2">Showing 5 of 5 scheduled posts</p>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}

// Subcomponents

function SidebarItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  if (active) {
    return (
      <button className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-r-md bg-blue-50 text-[#0077b5] font-semibold border-l-[3px] border-[#0077b5] text-left transition-colors">
        {icon}
        {label}
      </button>
    );
  }
  
  return (
    <button className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md text-slate-600 hover:bg-blue-50/50 hover:text-slate-900 border-l-[3px] border-transparent text-left transition-colors">
      {icon}
      {label}
    </button>
  );
}

function Tab({ label, count, active, onClick }: { label: string, count: number, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`px-5 py-2.5 text-sm font-medium border-b-2 flex items-center gap-2 transition-colors ${
        active 
          ? "border-blue-600 text-blue-700" 
          : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
      }`}
    >
      {label}
      <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-semibold ${
        active ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500"
      }`}>
        {count}
      </span>
    </button>
  );
}

function PostCard({ 
  day, 
  time, 
  persona, 
  personaInitials, 
  personaColor, 
  content, 
  type 
}: { 
  day: string, 
  time: string, 
  persona: string, 
  personaInitials: string, 
  personaColor: string, 
  content: string, 
  type: string 
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row items-start gap-4 shadow-sm relative z-10 transition-shadow hover:shadow-md">
      
      {/* Left: Date/Time */}
      <div className="w-24 flex-shrink-0 text-center sm:text-right sm:pr-4 sm:pt-1">
        <p className="text-sm font-semibold text-slate-900">{day}</p>
        <p className="text-xs text-slate-500">{time}</p>
      </div>
      
      {/* Middle: Content */}
      <div className="flex-1 min-w-0 flex flex-col gap-3">
        {/* Author Row */}
        <div className="flex items-center gap-2">
          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${personaColor}`}>
            {personaInitials}
          </div>
          <span className="text-sm font-medium text-slate-900">{persona}</span>
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-[#0077b5] border border-blue-100">
            Scheduled
          </span>
        </div>
        
        {/* Excerpt */}
        <div className="text-sm text-slate-700 line-clamp-2 whitespace-pre-line leading-relaxed text-left">
          {content}
        </div>
        
        {/* Meta / Type */}
        <div className="flex items-center">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-600">
            <MessageSquare className="w-3 h-3 mr-1.5" />
            {type}
          </span>
        </div>
      </div>
      
      {/* Right: Actions */}
      <div className="flex items-center gap-2 self-start pt-1 w-full sm:w-auto sm:justify-end mt-3 sm:mt-0">
        <Button variant="ghost" size="sm" className="h-8 px-3 text-slate-600">
          <Pencil className="w-3.5 h-3.5 mr-1.5" />
          Edit
        </Button>
        <Button variant="outline" size="sm" className="h-8 px-3 text-[#0077b5] border-[#0077b5] hover:bg-blue-50">
          <Send className="w-3.5 h-3.5 mr-1.5" />
          Publish Now
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
          <MoreHorizontal className="w-4 h-4" />
        </Button>
      </div>
      
    </div>
  );
}
