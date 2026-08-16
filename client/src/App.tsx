import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Zap } from "lucide-react";
import Dashboard from "@/pages/dashboard";
import Welcome from "@/pages/welcome";
import Personas from "@/pages/personas";
import Generate from "@/pages/generate";
import QuickGenerate from "@/pages/quick-generate";
import Posts from "@/pages/posts";
import Analytics from "@/pages/analytics";
import Settings from "@/pages/settings";
import ResumeBuilder from "@/pages/resume-builder";
import ProfileScorer from "@/pages/profile-scorer";
import WarmPath from "@/pages/warm-path";
import NotFound from "@/pages/not-found";

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/welcome": "Welcome",
  "/personas": "Persona Library",
  "/generate": "Generate Content",
  "/quick-generate": "Quick Idea",
  "/posts": "Posts",
  "/analytics": "Analytics",
  "/settings": "Settings",
  "/resume": "Resume Builder",
  "/score": "Profile Scorer",
  "/warm-path": "Warm Paths",
};

function AppHeader() {
  const [location, setLocation] = useLocation();
  const pathname = location.split("?")[0];
  const title = pageTitles[pathname] || "LinkedIn Growth AI";

  return (
    <header className="flex items-center justify-between gap-4 border-b border-border px-4 py-3 bg-background">
      <div className="flex items-center gap-3">
        <SidebarTrigger data-testid="button-sidebar-toggle" />
        <h2 className="text-base font-semibold text-foreground" data-testid="text-page-title">
          {title}
        </h2>
      </div>
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          onClick={() => setLocation("/quick-generate")}
          data-testid="button-quick-create"
          className="gap-2"
        >
          <Zap className="h-4 w-4" />
          Quick Create
        </Button>
        <ThemeToggle />
      </div>
    </header>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/welcome" component={Welcome} />
      <Route path="/personas" component={Personas} />
      <Route path="/generate" component={Generate} />
      <Route path="/quick-generate" component={QuickGenerate} />
      <Route path="/posts" component={Posts} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/settings" component={Settings} />
      <Route path="/resume" component={ResumeBuilder} />
      <Route path="/score" component={ProfileScorer} />
      <Route path="/warm-path" component={WarmPath} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="linkedin-ai-theme">
        <TooltipProvider>
          <SidebarProvider style={style as React.CSSProperties}>
            <div className="flex h-screen w-full">
              <AppSidebar />
              <div className="flex flex-col flex-1 overflow-hidden">
                <AppHeader />
                <main className="flex-1 overflow-auto p-6 bg-background">
                  <Router />
                </main>
              </div>
            </div>
          </SidebarProvider>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
