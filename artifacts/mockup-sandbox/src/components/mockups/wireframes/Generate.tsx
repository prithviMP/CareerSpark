import React from "react";
import { 
  LayoutDashboard, 
  Users, 
  PenTool, 
  Zap, 
  FileText, 
  BarChart3, 
  Settings,
  CheckCircle2,
  Circle,
  CircleDot,
  User,
  ChevronRight,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function Generate() {
  return (
    <div className="flex h-screen w-full bg-slate-50 text-slate-900 font-sans">
      {/* Sidebar */}
      <div className="w-64 border-r border-slate-200 bg-white flex flex-col hidden md:flex">
        <div className="p-6">
          <div className="flex items-center gap-2 font-bold text-xl text-slate-900">
            <Zap className="h-6 w-6 text-blue-600" fill="currentColor" />
            <span>GrowthAI</span>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-1 mt-4 text-sm font-medium">
          <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 rounded-md hover:bg-slate-50">
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 rounded-md hover:bg-slate-50">
            <Users className="h-4 w-4" />
            Personas
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2 bg-blue-50 text-blue-700 rounded-md">
            <PenTool className="h-4 w-4" />
            Generate
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 rounded-md hover:bg-slate-50">
            <Zap className="h-4 w-4" />
            Quick Idea
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 rounded-md hover:bg-slate-50">
            <FileText className="h-4 w-4" />
            Posts
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 rounded-md hover:bg-slate-50">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 rounded-md hover:bg-slate-50">
            <Settings className="h-4 w-4" />
            Settings
          </a>
        </nav>

        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center">
              <User className="h-4 w-4 text-slate-500" />
            </div>
            <div className="text-sm">
              <div className="font-medium text-slate-900">Jane Doe</div>
              <div className="text-slate-500 text-xs">Free Plan</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="px-8 py-6 border-b border-slate-200 bg-white">
          <h1 className="text-2xl font-bold text-slate-900 mb-1">Generate Content</h1>
          <p className="text-slate-500">Create LinkedIn posts in your persona's style</p>
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-5xl mx-auto flex flex-col lg:flex-row gap-12">
            
            {/* Left Column: Form (Step 2) */}
            <div className="flex-1 space-y-8">
              
              {/* Progress Indicator */}
              <div className="flex items-center text-sm font-medium">
                <div className="flex items-center text-green-600">
                  <CheckCircle2 className="h-5 w-5 mr-2" />
                  <span>1. Choose Persona</span>
                </div>
                <div className="w-12 h-px bg-slate-300 mx-4"></div>
                <div className="flex items-center text-blue-600">
                  <CircleDot className="h-5 w-5 mr-2" />
                  <span>2. Describe Topic</span>
                </div>
                <div className="w-12 h-px bg-slate-300 mx-4"></div>
                <div className="flex items-center text-slate-400">
                  <Circle className="h-5 w-5 mr-2" />
                  <span>3. Review Results</span>
                </div>
              </div>

              {/* Step 2 Content */}
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 mb-4">Tell us what to write about</h2>
                  
                  {/* Selected Persona */}
                  <div className="mb-6 flex items-center">
                    <span className="text-sm text-slate-500 mr-3">Using persona:</span>
                    <Badge variant="secondary" className="px-3 py-1.5 text-sm bg-white border border-slate-200 shadow-sm flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-[10px] font-bold">M</div>
                      Marketing Mike
                      <CheckCircle2 className="h-3 w-3 text-green-500 ml-1" />
                    </Badge>
                    <Button variant="link" className="text-blue-600 text-xs ml-2 h-auto p-0">Change</Button>
                  </div>

                  {/* Topic Textarea */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Topic details</label>
                    <Textarea 
                      placeholder="What's your post about? E.g. 'The future of remote work and how teams can stay productive'"
                      className="min-h-[120px] resize-none text-base"
                      defaultValue="I want to write about how AI is changing frontend development, but focusing on how it makes developers more creative rather than replacing them. Give a few examples of new workflows."
                    />
                  </div>
                </div>

                {/* Content Type Options */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-slate-700">Format</label>
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" className="justify-start bg-blue-50 border-blue-200 text-blue-800 hover:bg-blue-50 hover:text-blue-800">
                      <div className="w-2 h-2 rounded-full bg-blue-600 mr-2" />
                      Thought Leadership
                    </Button>
                    <Button variant="outline" className="justify-start text-slate-600">
                      <div className="w-2 h-2 rounded-full border border-slate-300 mr-2" />
                      How-To Guide
                    </Button>
                    <Button variant="outline" className="justify-start text-slate-600">
                      <div className="w-2 h-2 rounded-full border border-slate-300 mr-2" />
                      Personal Story
                    </Button>
                    <Button variant="outline" className="justify-start text-slate-600">
                      <div className="w-2 h-2 rounded-full border border-slate-300 mr-2" />
                      Industry News
                    </Button>
                  </div>
                </div>

                {/* Tone Slider */}
                <div className="space-y-4 pt-2">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-slate-700">Tone Adjuster</label>
                  </div>
                  <div className="px-2">
                    <Slider defaultValue={[50]} max={100} step={1} className="w-full" />
                    <div className="flex justify-between mt-2 text-xs text-slate-500 font-medium">
                      <span>Professional</span>
                      <span>Balanced</span>
                      <span>Conversational</span>
                    </div>
                  </div>
                </div>

                {/* Action Area */}
                <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
                  <div className="text-sm text-slate-500 flex items-center">
                    <Zap className="h-4 w-4 mr-1 text-amber-500" />
                    Estimated time: ~15 seconds
                  </div>
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-8 shadow-md">
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate 3 Variations
                  </Button>
                </div>
              </div>
            </div>

            {/* Right Column: Preview Panel */}
            <div className="w-full lg:w-[400px]">
              <div className="bg-slate-100 border border-slate-200 border-dashed rounded-xl p-6 h-full min-h-[600px] flex flex-col">
                <div className="mb-6 flex items-center justify-between">
                  <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider">Preview Results</h3>
                </div>

                <div className="space-y-4 opacity-60">
                  {/* Skeleton Card 1 */}
                  <Card className="shadow-sm border-slate-200">
                    <CardHeader className="p-4 pb-2 flex flex-row items-center gap-3">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-[120px]" />
                        <Skeleton className="h-3 w-[80px]" />
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-2 space-y-3">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-[90%]" />
                      <Skeleton className="h-4 w-[95%]" />
                      <Skeleton className="h-4 w-[80%]" />
                    </CardContent>
                  </Card>

                  {/* Skeleton Card 2 */}
                  <Card className="shadow-sm border-slate-200">
                    <CardHeader className="p-4 pb-2 flex flex-row items-center gap-3">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-[120px]" />
                        <Skeleton className="h-3 w-[80px]" />
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-2 space-y-3">
                      <Skeleton className="h-4 w-[85%]" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-[75%]" />
                    </CardContent>
                  </Card>
                  
                  {/* Skeleton Card 3 - partially visible */}
                  <Card className="shadow-sm border-slate-200 relative overflow-hidden">
                    <CardHeader className="p-4 pb-2 flex flex-row items-center gap-3">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-[120px]" />
                        <Skeleton className="h-3 w-[80px]" />
                      </div>
                    </CardHeader>
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-100 z-10" />
                  </Card>
                </div>
                
                <div className="mt-auto pt-6 text-center">
                  <p className="text-sm text-slate-500 max-w-[250px] mx-auto">
                    Your generated variations will appear here, ready to be reviewed and scheduled.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
