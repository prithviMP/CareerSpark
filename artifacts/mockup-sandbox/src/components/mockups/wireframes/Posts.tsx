import React from "react";
import { 
  LayoutDashboard, 
  Users, 
  PenTool, 
  Zap, 
  FileText, 
  BarChart, 
  Settings,
  MoreHorizontal,
  Edit2,
  Send,
  Calendar,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function Posts() {
  const posts = [
    {
      id: 1,
      persona: "Marketing Mike",
      personaInitials: "MM",
      date: "Tomorrow, 9:00 AM",
      preview: "The future of AI in marketing isn't about replacing creativity — it's about amplifying it. Here's what I've learned from scaling 3 campaigns this month...",
    },
    {
      id: 2,
      persona: "Founder Sarah",
      personaInitials: "FS",
      date: "Tomorrow, 2:00 PM",
      preview: "We just hit 10k MRR. Looking back, the hardest part wasn't building the product, it was figuring out distribution. 🧵 5 lessons from the trenches:",
    },
    {
      id: 3,
      persona: "DevRel Dan",
      personaInitials: "DD",
      date: "Apr 12, 10:30 AM",
      preview: "Stop using useEffect for everything. Your React apps are slow because you're treating effects like event listeners. Here's the modern approach to state...",
    },
    {
      id: 4,
      persona: "Marketing Mike",
      personaInitials: "MM",
      date: "Apr 14, 8:15 AM",
      preview: "Unpopular opinion: B2B SaaS landing pages look exactly the same right now. Dark mode, bento grids, glowing borders. It's time to stand out.",
    },
    {
      id: 5,
      persona: "Recruiter Rachel",
      personaInitials: "RR",
      date: "Apr 15, 1:00 PM",
      preview: "Hiring managers: stop looking for 'rockstars' and start looking for aligned values. The best hire I made this year didn't check every technical box.",
    }
  ];

  return (
    <div className="flex h-screen bg-white text-zinc-900 font-sans overflow-hidden">
      {/* Sidebar */}
      <div className="w-56 border-r border-zinc-200 bg-zinc-50 flex flex-col justify-between hidden md:flex">
        <div>
          <div className="p-4 flex items-center gap-2 font-bold text-lg border-b border-zinc-200">
            <div className="w-6 h-6 bg-blue-600 rounded-md"></div>
            LinkedInGrowth
          </div>
          <nav className="p-3 space-y-1">
            <Button variant="ghost" className="w-full justify-start text-zinc-500 font-normal">
              <LayoutDashboard className="mr-2 h-4 w-4" /> Dashboard
            </Button>
            <Button variant="ghost" className="w-full justify-start text-zinc-500 font-normal">
              <Users className="mr-2 h-4 w-4" /> Personas
            </Button>
            <Button variant="ghost" className="w-full justify-start text-zinc-500 font-normal">
              <PenTool className="mr-2 h-4 w-4" /> Generate
            </Button>
            <Button variant="ghost" className="w-full justify-start text-zinc-500 font-normal">
              <Zap className="mr-2 h-4 w-4" /> Quick Idea
            </Button>
            <Button variant="secondary" className="w-full justify-start font-medium bg-white shadow-sm border border-zinc-200">
              <FileText className="mr-2 h-4 w-4 text-blue-600" /> Posts
            </Button>
            <Button variant="ghost" className="w-full justify-start text-zinc-500 font-normal">
              <BarChart className="mr-2 h-4 w-4" /> Analytics
            </Button>
            <Button variant="ghost" className="w-full justify-start text-zinc-500 font-normal">
              <Settings className="mr-2 h-4 w-4" /> Settings
            </Button>
          </nav>
        </div>
        <div className="p-4 border-t border-zinc-200">
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-zinc-200 text-zinc-700 text-xs">U</AvatarFallback>
            </Avatar>
            <div className="text-sm">
              <p className="font-medium">User Account</p>
              <p className="text-xs text-zinc-500">Pro Plan</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Header */}
        <header className="px-8 py-6 border-b border-zinc-200 bg-white">
          <h1 className="text-2xl font-bold tracking-tight">Posts</h1>
          <p className="text-zinc-500 mt-1">Manage your LinkedIn content</p>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto p-8 bg-zinc-50/50">
          <div className="max-w-4xl mx-auto space-y-6">
            
            {/* Tabs */}
            <div className="flex items-center justify-between">
              <Tabs defaultValue="scheduled" className="w-[400px]">
                <TabsList className="grid w-full grid-cols-3 bg-zinc-100">
                  <TabsTrigger value="drafts" className="text-zinc-600">Drafts (2)</TabsTrigger>
                  <TabsTrigger value="scheduled" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">Scheduled (5)</TabsTrigger>
                  <TabsTrigger value="published" className="text-zinc-600">Published (12)</TabsTrigger>
                </TabsList>
              </Tabs>
              
              <Button>
                <PenTool className="mr-2 w-4 h-4" /> New Post
              </Button>
            </div>

            {/* Drafts Hint */}
            <Card className="bg-blue-50/50 border-blue-100 shadow-none">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center text-sm text-blue-800">
                  <FileText className="w-4 h-4 mr-2 opacity-70" />
                  You have <span className="font-semibold mx-1">2 drafts</span> ready to review.
                </div>
                <Button variant="link" size="sm" className="text-blue-600 h-auto p-0">
                  View Drafts <ArrowRight className="ml-1 w-3 h-3" />
                </Button>
              </CardContent>
            </Card>

            {/* Scheduled Posts List */}
            <div className="space-y-4">
              {posts.map((post) => (
                <Card key={post.id} className="overflow-hidden">
                  <CardContent className="p-0">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center p-5 gap-4">
                      
                      {/* Status & Info */}
                      <div className="flex-1 min-w-0 space-y-3">
                        <div className="flex items-center gap-3 text-sm">
                          <Badge variant="secondary" className="bg-blue-50 text-blue-700 hover:bg-blue-50 border-blue-200">
                            Scheduled
                          </Badge>
                          <div className="flex items-center text-zinc-500 font-medium">
                            <Calendar className="w-3.5 h-3.5 mr-1.5" />
                            {post.date}
                          </div>
                          <div className="flex items-center text-zinc-500">
                            <span className="w-1 h-1 rounded-full bg-zinc-300 mx-2"></span>
                            <Avatar className="w-5 h-5 mr-1.5">
                              <AvatarFallback className="text-[10px] bg-zinc-100">{post.personaInitials}</AvatarFallback>
                            </Avatar>
                            {post.persona}
                          </div>
                        </div>
                        
                        {/* Preview */}
                        <p className="text-sm text-zinc-700 line-clamp-2 pr-4 leading-relaxed">
                          {post.preview}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 shrink-0 sm:ml-4 pt-4 sm:pt-0 border-t sm:border-t-0 border-zinc-100 w-full sm:w-auto">
                        <Button variant="outline" size="sm" className="h-9">
                          <Edit2 className="w-3.5 h-3.5 mr-2" />
                          Edit
                        </Button>
                        <Button variant="default" size="sm" className="h-9 bg-zinc-900 hover:bg-zinc-800">
                          <Send className="w-3.5 h-3.5 mr-2" />
                          Publish Now
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-9 w-9 text-zinc-500">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>Reschedule</DropdownMenuItem>
                            <DropdownMenuItem>Move to Drafts</DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600">Delete Post</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
