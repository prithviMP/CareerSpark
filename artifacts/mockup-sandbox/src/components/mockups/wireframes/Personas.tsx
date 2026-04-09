import React from "react";
import { 
  Search, 
  Plus, 
  LayoutDashboard, 
  Users, 
  PenTool, 
  Lightbulb, 
  FileText, 
  BarChart3, 
  Settings,
  MoreVertical,
  Loader2,
  Trash2,
  CheckCircle2
} from "lucide-react";
import { Avatar, AvatarFallback } from "../../ui/avatar";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Badge } from "../../ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../../ui/card";

export function Personas() {
  return (
    <div className="flex h-screen w-full bg-zinc-50 font-sans text-zinc-900">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 flex h-screen w-[240px] flex-col border-r border-zinc-200 bg-white">
        <div className="p-6">
          <div className="flex items-center gap-2 font-bold text-lg">
            <div className="h-6 w-6 rounded-md bg-zinc-900" />
            LinkedIn Growth AI
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-4 py-4">
          <NavItem icon={<LayoutDashboard size={18} />} label="Dashboard" />
          <NavItem icon={<Users size={18} />} label="Personas" active />
          <NavItem icon={<PenTool size={18} />} label="Generate" />
          <NavItem icon={<Lightbulb size={18} />} label="Quick Idea" />
          <NavItem icon={<FileText size={18} />} label="Posts" />
          <NavItem icon={<BarChart3 size={18} />} label="Analytics" />
          <NavItem icon={<Settings size={18} />} label="Settings" />
        </nav>

        <div className="border-t border-zinc-200 p-4">
          <div className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-zinc-100 cursor-pointer transition-colors">
            <Avatar className="h-9 w-9 border border-zinc-200">
              <AvatarFallback className="bg-zinc-100 text-zinc-600">AJ</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-sm font-medium">Alex Johnson</span>
              <span className="text-xs text-zinc-500">Free Plan</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-[240px] flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-zinc-200 bg-white px-8 py-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Persona Library</h1>
            <p className="text-sm text-zinc-500 mt-1">Manage your AI writing personas</p>
          </div>
          <Button className="bg-zinc-900 text-white hover:bg-zinc-800">
            <Plus className="mr-2 h-4 w-4" />
            Create Persona
          </Button>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto p-8">
          <div className="mx-auto max-w-5xl space-y-6">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <Input 
                className="pl-10 border-zinc-200 bg-white" 
                placeholder="Search personas..." 
              />
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Card 1: Ready */}
              <Card className="border-zinc-200 shadow-sm bg-white flex flex-col">
                <CardHeader className="flex flex-row items-start justify-between pb-2">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 border border-zinc-200">
                      <AvatarFallback className="bg-zinc-100 text-zinc-600 font-medium">MM</AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-base font-semibold">Marketing Mike</CardTitle>
                      <CardDescription className="text-xs mt-1">3 sample posts analyzed</CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 gap-1 pr-2">
                    <CheckCircle2 className="h-3 w-3" />
                    Ready
                  </Badge>
                </CardHeader>
                <CardContent className="flex-1">
                  <p className="text-sm text-zinc-600 line-clamp-2 mt-2">
                    Professional, data-driven tone with industry insights. Uses bullet points often and ends with an engaging question.
                  </p>
                </CardContent>
                <CardFooter className="pt-4 border-t border-zinc-100 flex gap-2">
                  <Button className="w-full bg-zinc-900 hover:bg-zinc-800">Use Persona</Button>
                  <Button variant="ghost" size="icon" className="text-zinc-500 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>

              {/* Card 2: Analyzing */}
              <Card className="border-zinc-200 shadow-sm bg-white flex flex-col">
                <CardHeader className="flex flex-row items-start justify-between pb-2">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 border border-zinc-200">
                      <AvatarFallback className="bg-zinc-100 text-zinc-600 font-medium">TS</AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-base font-semibold">Tech Sarah</CardTitle>
                      <CardDescription className="text-xs mt-1">5 sample posts analyzed</CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 gap-1 pr-2">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Analyzing
                  </Badge>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="space-y-2 mt-2">
                    <div className="h-4 bg-zinc-100 rounded animate-pulse w-full"></div>
                    <div className="h-4 bg-zinc-100 rounded animate-pulse w-4/5"></div>
                  </div>
                </CardContent>
                <CardFooter className="pt-4 border-t border-zinc-100 flex gap-2">
                  <Button disabled className="w-full bg-zinc-100 text-zinc-400">Use Persona</Button>
                  <Button variant="ghost" size="icon" className="text-zinc-500 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>

              {/* Card 3: Ready */}
              <Card className="border-zinc-200 shadow-sm bg-white flex flex-col">
                <CardHeader className="flex flex-row items-start justify-between pb-2">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 border border-zinc-200">
                      <AvatarFallback className="bg-zinc-100 text-zinc-600 font-medium">CV</AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-base font-semibold">CEO Voice</CardTitle>
                      <CardDescription className="text-xs mt-1">12 sample posts analyzed</CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 gap-1 pr-2">
                    <CheckCircle2 className="h-3 w-3" />
                    Ready
                  </Badge>
                </CardHeader>
                <CardContent className="flex-1">
                  <p className="text-sm text-zinc-600 line-clamp-2 mt-2">
                    Visionary, big-picture thinking. Focuses on leadership, company culture, and future trends. Highly inspirational.
                  </p>
                </CardContent>
                <CardFooter className="pt-4 border-t border-zinc-100 flex gap-2">
                  <Button className="w-full bg-zinc-900 hover:bg-zinc-800">Use Persona</Button>
                  <Button variant="ghost" size="icon" className="text-zinc-500 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>

            </div>

            {/* Empty Area */}
            <div className="mt-8 rounded-xl border-2 border-dashed border-zinc-200 bg-zinc-50/50 py-12 text-center flex flex-col items-center justify-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 mb-4">
                <Plus className="h-6 w-6 text-zinc-400" />
              </div>
              <h3 className="text-sm font-medium text-zinc-900">Add another persona</h3>
              <p className="text-xs text-zinc-500 mt-1 max-w-sm">
                Create more writing profiles to match different content pillars or target audiences.
              </p>
              <Button variant="outline" className="mt-4 border-zinc-200 text-zinc-700 bg-white">
                Create Persona
              </Button>
            </div>
            
          </div>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <div
      className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors cursor-pointer
        ${active 
          ? "bg-zinc-100 text-zinc-900" 
          : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
        }
      `}
    >
      <span className={active ? "text-zinc-900" : "text-zinc-400"}>{icon}</span>
      {label}
    </div>
  );
}
