import { Home, Users, Sparkles, Zap, Calendar, BarChart3, Settings, FileText, Target, Waypoints } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar";

interface UserProfile {
  name: string;
  headline: string;
  picture: string | null;
  email: string | null;
}

const menuItems = [
  { title: "Dashboard", url: "/", icon: Home },
  { title: "Personas", url: "/personas", icon: Users },
  { title: "Generate", url: "/generate", icon: Sparkles },
  { title: "Quick Idea", url: "/quick-generate", icon: Zap },
  { title: "Posts", url: "/posts", icon: Calendar },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
  { title: "Resume Builder", url: "/resume", icon: FileText },
  { title: "Profile Scorer", url: "/score", icon: Target },
  { title: "Warm Paths", url: "/warm-path", icon: Waypoints },
];

export function AppSidebar() {
  const [location] = useLocation();

  const { data: profile } = useQuery<UserProfile>({
    queryKey: ["/api/user/profile"],
  });

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Sparkles className="h-4.5 w-4.5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-sidebar-foreground leading-tight">LinkedIn Growth AI</span>
            <span className="text-[11px] text-sidebar-foreground/50 leading-tight">Content Studio</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="pt-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={location === "/settings"}
                  data-testid="link-settings"
                >
                  <Link href="/settings">
                    <Settings className="h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3">
        <Link href="/settings" data-testid="link-user-profile">
          <div className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-sidebar-accent transition-colors cursor-pointer">
            <Avatar className="h-8 w-8 shrink-0">
              {profile?.picture && (
                <AvatarImage src={profile.picture} alt={profile.name} />
              )}
              <AvatarFallback className="bg-primary/20 text-sidebar-primary text-xs font-bold">
                {profile?.name ? getInitials(profile.name) : "YN"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate text-sidebar-foreground">
                {profile?.name || "Your Name"}
              </p>
              <p className="text-[11px] text-sidebar-foreground/50 truncate">
                {profile?.email || "Account"}
              </p>
            </div>
          </div>
        </Link>
      </SidebarFooter>
    </Sidebar>
  );
}
