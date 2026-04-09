import React, { useState } from "react";
import { Sparkles, Home, PenTool, LayoutTemplate, Users, Settings, Plus, Search, Filter, Loader2, CheckCircle2, Clock, MoreVertical, Edit2 } from "lucide-react";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "../../ui/avatar";
import { Badge } from "../../ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "../../ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../../ui/dropdown-menu";

export function Personas() {
  const [searchQuery, setSearchQuery] = useState("");

  const personas = [
    {
      id: 1,
      name: "Alex Marketing",
      role: "Senior Marketing Manager",
      initials: "AM",
      color: "bg-blue-100 text-blue-700",
      status: "ready",
      stylePreview: "Data-driven insights with a conversational twist, uses numbered lists and rhetorical questions.",
      postsAnalyzed: 24,
      lastUsed: "2 hours ago",
    },
    {
      id: 2,
      name: "Tech Founder",
      role: "Startup CEO / Founder",
      initials: "TF",
      color: "bg-emerald-100 text-emerald-700",
      status: "ready",
      stylePreview: "Visionary but grounded, short punchy sentences, often ends with an open question to the audience.",
      postsAnalyzed: 12,
      lastUsed: "1 day ago",
    },
    {
      id: 3,
      name: "Product Design",
      role: "Lead Product Designer",
      initials: "PD",
      color: "bg-rose-100 text-rose-700",
      status: "analyzing",
      stylePreview: "Analyzing recent LinkedIn posts to extract tone, formatting habits, and common vocabulary...",
      postsAnalyzed: 4,
      lastUsed: "Never",
    },
    {
      id: 4,
      name: "Sales Leader",
      role: "VP of Sales",
      initials: "SL",
      color: "bg-amber-100 text-amber-700",
      status: "ready",
      stylePreview: "High-energy, direct, focused on outcomes and frameworks. Uses emojis sparingly but effectively.",
      postsAnalyzed: 45,
      lastUsed: "5 days ago",
    }
  ];

  return (
    <div className="flex h-screen w-full bg-[#f8fafc] font-sans">
      {/* Sidebar */}
      <div className="w-[220px] bg-white border-r border-slate-200 flex flex-col flex-shrink-0">
        <div className="h-14 flex items-center px-4 border-b border-slate-100">
          <div className="flex items-center gap-2 text-[#0077b5] font-semibold text-sm">
            <Sparkles className="w-4 h-4" />
            <span>LinkedIn Growth AI</span>
          </div>
        </div>

        <div className="flex-1 py-4 flex flex-col gap-1 px-2">
          <NavItem icon={<Home className="w-4 h-4" />} label="Dashboard" />
          <NavItem icon={<PenTool className="w-4 h-4" />} label="Generate" />
          <NavItem icon={<LayoutTemplate className="w-4 h-4" />} label="Templates" />
          <NavItem icon={<Users className="w-4 h-4" />} label="Personas" active />
          <NavItem icon={<Settings className="w-4 h-4" />} label="Settings" />
        </div>

        <div className="p-4 border-t border-slate-100 mt-auto">
          <div className="flex items-center gap-3">
            <Avatar className="w-8 h-8 rounded-full">
              <AvatarImage src="https://i.pravatar.cc/150?u=a042581f4e29026704d" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-slate-900">John Doe</span>
              <span className="text-xs text-slate-500">Free Plan</span>
            </div>
          </div>
          <div className="mt-3 bg-slate-50 rounded-md p-2 flex items-center justify-between border border-slate-100">
            <span className="text-xs text-slate-500 font-medium">Usage</span>
            <span className="text-xs font-semibold text-slate-700">12 / 50</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header Bar */}
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
            <span className="text-slate-400">Dashboard</span>
            <span className="text-slate-400">/</span>
            <span className="text-slate-900">Personas</span>
          </div>
          <div className="flex items-center gap-3">
            <Button className="bg-[#0077b5] hover:bg-[#006097] text-white h-8 px-3 text-xs font-medium">
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Create Persona
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-8">
          <div className="max-w-5xl mx-auto space-y-6">
            
            {/* Page Header */}
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight text-left">Your Writing Personas</h1>
              <p className="text-slate-500 mt-1 text-left">AI profiles that write in your voice</p>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-3">
              <div className="relative w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input 
                  placeholder="Search personas..." 
                  className="pl-9 h-9 bg-white border-slate-200"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select defaultValue="all">
                <SelectTrigger className="w-36 h-9 bg-white border-slate-200">
                  <div className="flex items-center gap-2">
                    <Filter className="w-3.5 h-3.5 text-slate-400" />
                    <SelectValue placeholder="All Status" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="ready">Ready</SelectItem>
                  <SelectItem value="analyzing">Analyzing</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {personas.map((persona) => (
                <Card 
                  key={persona.id} 
                  className={`border-slate-200 rounded-xl shadow-sm bg-white overflow-hidden transition-all hover:shadow-md ${
                    persona.status === 'analyzing' ? 'opacity-80' : ''
                  }`}
                >
                  <CardHeader className="p-5 pb-0">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-12 h-12 border border-slate-100">
                          <AvatarFallback className={`${persona.color} font-semibold`}>
                            {persona.initials}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold text-slate-900 leading-tight text-left">{persona.name}</h3>
                          <p className="text-xs text-slate-500 mt-0.5 text-left">{persona.role}</p>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-slate-400 hover:text-slate-600">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem className="text-slate-600">
                            <Edit2 className="w-4 h-4 mr-2" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600 focus:text-red-600">
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    
                    <div className="mt-3 mb-1 text-left">
                      {persona.status === 'ready' ? (
                        <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50 border border-emerald-100 font-medium px-2 py-0.5 text-[10px] uppercase tracking-wider">
                          <CheckCircle2 className="w-3 h-3 mr-1 inline" /> Ready
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-amber-50 text-amber-700 hover:bg-amber-50 border border-amber-100 font-medium px-2 py-0.5 text-[10px] uppercase tracking-wider">
                          <Loader2 className="w-3 h-3 mr-1 inline animate-spin" /> Analyzing
                        </Badge>
                      )}
                    </div>
                  </CardHeader>

                  <CardContent className="p-5 pt-3 pb-4">
                    <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-600 italic border border-slate-100 relative">
                      <span className="text-slate-300 absolute top-2 left-2 text-2xl leading-none font-serif">"</span>
                      <p className="relative z-10 pl-4 pr-1 leading-relaxed line-clamp-3 text-left">
                        {persona.stylePreview}
                      </p>
                    </div>
                    
                    <div className="flex items-center justify-between mt-4 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {persona.postsAnalyzed} posts analyzed
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {persona.lastUsed}
                      </span>
                    </div>
                  </CardContent>

                  <CardFooter className="p-5 pt-4 border-t border-slate-100 mt-4 flex gap-2">
                    <Button 
                      className="flex-1 bg-[#0077b5] hover:bg-[#006097] text-white shadow-sm font-medium"
                      disabled={persona.status !== 'ready'}
                    >
                      Use Persona
                    </Button>
                    <Button variant="ghost" className="border border-slate-200 text-slate-600 hover:bg-slate-50">
                      Edit
                    </Button>
                  </CardFooter>
                </Card>
              ))}

              {/* Add New Card */}
              <button className="rounded-xl border-2 border-dashed border-slate-200 hover:border-[#0077b5]/50 bg-slate-50/50 hover:bg-blue-50/30 transition-colors flex flex-col items-center justify-center p-8 min-h-[300px] text-slate-500 hover:text-[#0077b5] group">
                <div className="w-12 h-12 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
                  <Plus className="w-5 h-5 text-slate-400 group-hover:text-[#0077b5]" />
                </div>
                <span className="font-semibold text-sm text-slate-700 group-hover:text-[#0077b5]">Add New Persona</span>
                <span className="text-xs text-slate-400 mt-1 max-w-[200px] text-center">Analyze LinkedIn posts to create a new writing style profile</span>
              </button>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <button
      className={`
        flex items-center gap-3 px-3 py-2 text-sm rounded-r-md rounded-l-none transition-colors w-full text-left
        ${active 
          ? "bg-blue-50 text-blue-700 font-semibold border-l-[3px] border-[#0077b5] pl-[9px]" 
          : "text-slate-600 hover:bg-blue-50/50 hover:text-blue-700 border-l-[3px] border-transparent pl-[9px]"
        }
      `}
    >
      <span className={active ? "text-[#0077b5]" : "text-slate-400 group-hover:text-blue-500"}>
        {icon}
      </span>
      {label}
    </button>
  );
}
