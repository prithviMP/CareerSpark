import React from "react";
import { 
  Search, 
  Plus, 
  PenSquare, 
  LayoutDashboard, 
  Users, 
  FileText, 
  Settings,
  MoreVertical,
  CheckCircle2,
  Loader2,
  Sparkles,
  PenTool,
  Lightbulb,
  BarChart3
} from "lucide-react";

import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Avatar, AvatarFallback } from "../../ui/avatar";

export function Personas() {
  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* LEFT SIDEBAR */}
      <aside className="w-[220px] bg-[#0f172a] text-slate-300 flex flex-col shrink-0 border-r border-slate-800">
        <div className="h-16 flex items-center px-6 border-b border-slate-800/50">
          <div className="flex items-center gap-2 text-white font-bold text-lg">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            Growth AI
          </div>
        </div>

        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
          <NavItem icon={<LayoutDashboard size={18} />} label="Dashboard" />
          <NavItem icon={<Users size={18} />} label="Personas" active />
          <NavItem icon={<PenTool size={18} />} label="Generate" />
          <NavItem icon={<Lightbulb size={18} />} label="Quick Idea" />
          <NavItem icon={<FileText size={18} />} label="Posts" />
          <NavItem icon={<BarChart3 size={18} />} label="Analytics" />
          <NavItem icon={<Settings size={18} />} label="Settings" />
        </nav>

        <div className="p-4 border-t border-slate-800/50">
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-slate-800/50 transition-colors cursor-pointer">
            <Avatar className="w-9 h-9 border border-slate-700 bg-slate-800">
              <AvatarFallback className="bg-slate-800 text-slate-300">JS</AvatarFallback>
            </Avatar>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium text-white truncate">Jane Smith</p>
              <p className="text-xs text-slate-400 truncate">Pro Plan</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* TOP BAR */}
        <header className="h-16 flex items-center justify-between px-8 bg-white border-b border-slate-200 shrink-0 shadow-sm z-10">
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Persona Library</h1>
          <div className="flex items-center gap-4">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
              <Input 
                placeholder="Search personas..." 
                className="w-64 pl-9 bg-slate-50 border-slate-200 focus-visible:ring-indigo-500 transition-all focus-visible:bg-white"
              />
            </div>
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm font-medium transition-all">
              <Plus className="w-4 h-4 mr-2" />
              Create Persona
            </Button>
          </div>
        </header>

        {/* CONTENT AREA */}
        <div className="flex-1 overflow-y-auto p-8 lg:p-12">
          <div className="max-w-6xl mx-auto space-y-8">
            {/* HERO AREA */}
            <div className="space-y-2">
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Your Writing Personas</h2>
              <p className="text-slate-500 text-lg max-w-2xl">Select a persona to start generating content in their unique voice and style.</p>
            </div>

            {/* PERSONA CARDS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              
              {/* Card 1: Ready */}
              <Card className="border-slate-200/60 shadow-sm hover:shadow-md transition-all duration-200 bg-white">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div className="flex gap-4 items-center">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-inner ring-2 ring-indigo-50 ring-offset-1">
                        MM
                      </div>
                      <div>
                        <CardTitle className="text-lg text-slate-900 font-bold">Marketing Mike</CardTitle>
                        <CardDescription className="text-slate-500 font-medium">Senior Marketing Manager</CardDescription>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-600 -mr-2 -mt-2">
                      <MoreVertical className="w-5 h-5" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 pb-4">
                  <div className="flex items-center gap-3 text-sm">
                    <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50 border-emerald-200/50 font-medium px-2.5 py-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                      Ready
                    </Badge>
                    <span className="text-slate-500 text-xs font-medium">4 posts analyzed</span>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-100">
                    <p className="text-sm text-slate-600 italic leading-relaxed line-clamp-2">
                      "Data-driven insights with a conversational twist. Focuses on actionable growth marketing tips and B2B SaaS trends..."
                    </p>
                  </div>
                </CardContent>
                <CardFooter className="flex gap-3 pt-2">
                  <Button className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm font-medium">
                    Use Persona
                  </Button>
                  <Button variant="outline" className="flex-1 border-slate-200 text-slate-700 hover:bg-slate-50 font-medium">
                    <PenSquare className="w-4 h-4 mr-2 text-slate-400" />
                    Edit
                  </Button>
                </CardFooter>
              </Card>

              {/* Card 2: Ready */}
              <Card className="border-slate-200/60 shadow-sm hover:shadow-md transition-all duration-200 bg-white">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div className="flex gap-4 items-center">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold text-lg shadow-inner ring-2 ring-blue-50 ring-offset-1">
                        SJ
                      </div>
                      <div>
                        <CardTitle className="text-lg text-slate-900 font-bold">Startup Sarah</CardTitle>
                        <CardDescription className="text-slate-500 font-medium">Founder & CEO</CardDescription>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-600 -mr-2 -mt-2">
                      <MoreVertical className="w-5 h-5" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 pb-4">
                  <div className="flex items-center gap-3 text-sm">
                    <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50 border-emerald-200/50 font-medium px-2.5 py-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                      Ready
                    </Badge>
                    <span className="text-slate-500 text-xs font-medium">12 posts analyzed</span>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-100">
                    <p className="text-sm text-slate-600 italic leading-relaxed line-clamp-2">
                      "Inspirational, authentic, and vulnerable leadership content. Shares lessons learned from building in public..."
                    </p>
                  </div>
                </CardContent>
                <CardFooter className="flex gap-3 pt-2">
                  <Button className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm font-medium">
                    Use Persona
                  </Button>
                  <Button variant="outline" className="flex-1 border-slate-200 text-slate-700 hover:bg-slate-50 font-medium">
                    <PenSquare className="w-4 h-4 mr-2 text-slate-400" />
                    Edit
                  </Button>
                </CardFooter>
              </Card>

              {/* Card 3: Analyzing */}
              <Card className="border-slate-200/60 shadow-sm bg-white/80">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div className="flex gap-4 items-center">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center text-white font-bold text-lg shadow-inner ring-2 ring-orange-50 ring-offset-1">
                        DT
                      </div>
                      <div>
                        <CardTitle className="text-lg text-slate-900 font-bold">Dev Tom</CardTitle>
                        <CardDescription className="text-slate-500 font-medium">Staff Engineer</CardDescription>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="text-slate-400 -mr-2 -mt-2" disabled>
                      <MoreVertical className="w-5 h-5" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 pb-4">
                  <div className="flex items-center gap-3 text-sm">
                    <Badge variant="secondary" className="bg-amber-50 text-amber-700 hover:bg-amber-50 border-amber-200/50 font-medium px-2.5 py-0.5">
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      Analyzing...
                    </Badge>
                    <span className="text-slate-400 text-xs font-medium">Processing 8 posts</span>
                  </div>
                  <div className="bg-slate-50/50 rounded-lg p-3.5 border border-slate-100 h-[68px] flex flex-col justify-center">
                    <div className="space-y-2">
                      <div className="h-2 bg-slate-200 rounded animate-pulse w-full"></div>
                      <div className="h-2 bg-slate-200 rounded animate-pulse w-4/5"></div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex gap-3 pt-2">
                  <Button disabled className="flex-1 bg-slate-100 text-slate-400 shadow-none border border-transparent font-medium">
                    Use Persona
                  </Button>
                  <Button disabled variant="outline" className="flex-1 border-slate-200/60 text-slate-400 font-medium">
                    <PenSquare className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                </CardFooter>
              </Card>

              {/* Add New Persona Card */}
              <button className="group flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl bg-slate-50/50 hover:bg-indigo-50/50 hover:border-indigo-400 transition-all duration-200 min-h-[290px] focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
                <div className="w-14 h-14 rounded-full bg-slate-100 group-hover:bg-indigo-100 flex items-center justify-center mb-4 transition-colors">
                  <Plus className="w-6 h-6 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                </div>
                <h3 className="text-lg font-bold text-slate-700 group-hover:text-indigo-700 transition-colors">Add New Persona</h3>
                <p className="text-sm text-slate-500 mt-1 max-w-[220px] text-center font-medium">Train an AI on sample posts to match a new voice.</p>
              </button>

            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <a
      href="#"
      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all
        ${active 
          ? "bg-indigo-500/10 text-indigo-400" 
          : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
        }
      `}
    >
      <span className={active ? "text-indigo-400" : "text-slate-400"}>{icon}</span>
      {label}
    </a>
  );
}
