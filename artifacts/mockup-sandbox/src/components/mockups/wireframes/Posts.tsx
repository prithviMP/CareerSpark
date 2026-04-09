import React, { useState } from "react";
import {
  LayoutDashboard,
  Users,
  PenTool,
  CalendarDays,
  Settings,
  Plus,
  MoreHorizontal,
  Edit2,
  Send,
  Calendar,
  Clock,
  Sparkles
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const MOCK_POSTS = [
  {
    id: 1,
    persona: "Growth Hacker",
    initials: "GH",
    color: "bg-emerald-500",
    content: "Stop overcomplicating your go-to-market strategy. Here's the 3-step framework that took us from $0 to $1M ARR in 9 months without a single sales hire: 🧵👇",
    date: "Tomorrow, 9:00 AM",
    status: "Scheduled",
  },
  {
    id: 2,
    persona: "Thought Leader",
    initials: "TL",
    color: "bg-blue-500",
    content: "The future of remote work isn't about better Zoom calls. It's about asynchronous communication and trusting your team. If you're still tracking hours, you're measuring the wrong thing.",
    date: "Wed, 2:30 PM",
    status: "Scheduled",
  },
  {
    id: 3,
    persona: "Tech Recruiter",
    initials: "TR",
    color: "bg-purple-500",
    content: "Unpopular opinion: LeetCode interviews are broken. We recently changed our entire engineering hiring process to focus on real-world pair programming, and the quality of hires has skyrocketed.",
    date: "Thu, 10:15 AM",
    status: "Scheduled",
  },
  {
    id: 4,
    persona: "Product Maker",
    initials: "PM",
    color: "bg-orange-500",
    content: "Just shipped our biggest feature of the year! 🚀 It took 3 months of hard work from the whole team, but seeing the early customer feedback makes it all worth it. Here's a quick teardown of what we built...",
    date: "Fri, 1:00 PM",
    status: "Scheduled",
  },
  {
    id: 5,
    persona: "Growth Hacker",
    initials: "GH",
    color: "bg-emerald-500",
    content: "Most SaaS companies leak 20% of their revenue through failed payments. Here's the exact dunning sequence we use to recover 85% of failed charges automatically. Steal this setup:",
    date: "Mon (Next), 8:45 AM",
    status: "Scheduled",
  }
];

export function Posts() {
  const [activeTab, setActiveTab] = useState("scheduled");

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Sidebar */}
      <aside className="w-[220px] bg-slate-900 text-slate-300 flex flex-col fixed inset-y-0 left-0 z-10">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-white font-bold text-lg tracking-tight">Growth AI</span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1">
          <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-slate-800 transition-colors">
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-medium text-sm">Dashboard</span>
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-slate-800 transition-colors">
            <Users className="w-5 h-5" />
            <span className="font-medium text-sm">Personas</span>
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-slate-800 transition-colors">
            <PenTool className="w-5 h-5" />
            <span className="font-medium text-sm">Generate</span>
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-md bg-indigo-500/10 text-indigo-400 relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-500 rounded-r-full" />
            <CalendarDays className="w-5 h-5" />
            <span className="font-medium text-sm">Posts</span>
          </a>
        </nav>

        <div className="p-4 mt-auto border-t border-slate-800">
          <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-slate-800 transition-colors mb-4">
            <Settings className="w-5 h-5" />
            <span className="font-medium text-sm">Settings</span>
          </a>
          <div className="flex items-center gap-3 px-3 py-2">
            <Avatar className="w-8 h-8 border border-slate-700">
              <AvatarImage src="https://github.com/shadcn.png" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-white">Jane Doe</span>
              <span className="text-xs text-slate-500">Free Plan</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-[220px] p-8 max-w-5xl mx-auto w-full">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">My Content</h1>
            <p className="text-slate-500 mt-1">Manage and schedule your LinkedIn posts</p>
          </div>
          <Button className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm font-medium h-10 px-4">
            <Plus className="w-4 h-4 mr-2" />
            New Post
          </Button>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-slate-200">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('drafts')}
              className={`pb-4 text-sm font-medium transition-colors relative ${
                activeTab === 'drafts' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Drafts <span className="ml-1.5 bg-slate-100 text-slate-600 py-0.5 px-2 rounded-full text-xs">2</span>
              {activeTab === 'drafts' && (
                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-t-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('scheduled')}
              className={`pb-4 text-sm font-medium transition-colors relative ${
                activeTab === 'scheduled' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Scheduled <span className="ml-1.5 bg-indigo-50 text-indigo-600 py-0.5 px-2 rounded-full text-xs">5</span>
              {activeTab === 'scheduled' && (
                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-t-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('published')}
              className={`pb-4 text-sm font-medium transition-colors relative ${
                activeTab === 'published' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Published <span className="ml-1.5 bg-slate-100 text-slate-600 py-0.5 px-2 rounded-full text-xs">12</span>
              {activeTab === 'published' && (
                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-t-full" />
              )}
            </button>
          </div>
        </div>

        {/* Posts List */}
        <div className="space-y-4">
          {MOCK_POSTS.map((post) => (
            <Card key={post.id} className="border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden group">
              <CardContent className="p-0">
                <div className="flex items-center p-5 gap-6">
                  {/* Persona Info */}
                  <div className="flex flex-col items-center justify-center w-24 shrink-0">
                    <div className={`w-12 h-12 rounded-full ${post.color} text-white flex items-center justify-center text-lg font-bold mb-2 ring-4 ring-white shadow-sm`}>
                      {post.initials}
                    </div>
                    <span className="text-xs font-medium text-slate-600 text-center leading-tight">
                      {post.persona}
                    </span>
                  </div>

                  {/* Content Preview */}
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-700 text-sm leading-relaxed line-clamp-2 pr-4">
                      {post.content}
                    </p>
                  </div>

                  {/* Metadata & Actions */}
                  <div className="flex items-center gap-4 shrink-0 pl-4 border-l border-slate-100">
                    <div className="flex flex-col items-end gap-2 w-36">
                      <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-50 font-medium px-2.5 py-0.5">
                        {post.status}
                      </Badge>
                      <div className="flex items-center text-xs text-slate-500 font-medium">
                        <Clock className="w-3.5 h-3.5 mr-1.5" />
                        {post.date}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 border-l border-slate-100 pl-4">
                      <Button variant="outline" size="sm" className="h-9">
                        <Edit2 className="h-3.5 w-3.5 mr-2" />
                        Edit
                      </Button>
                      <Button variant="default" size="sm" className="h-9 bg-indigo-600 hover:bg-indigo-700 text-white border-transparent">
                        <Send className="h-3.5 w-3.5 mr-2" />
                        Publish Now
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-500">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem>View Preview</DropdownMenuItem>
                          <DropdownMenuItem>Duplicate</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Load More */}
        <div className="mt-8 text-center">
          <button className="text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors underline-offset-4 hover:underline">
            Load more posts
          </button>
        </div>
      </main>
    </div>
  );
}
