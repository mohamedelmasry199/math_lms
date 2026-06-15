import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { 
  LayoutDashboard, Users, BookOpen, Presentation, 
  CreditCard, Calendar, FileText, ClipboardList, 
  Briefcase, Megaphone, Settings, LogOut, GraduationCap, Link as LinkIcon
} from "lucide-react";
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/students", label: "Students", icon: Users },
    { href: "/grades", label: "Grades", icon: GraduationCap },
    { href: "/lessons", label: "Lessons", icon: Presentation },
    { href: "/plans", label: "Plans", icon: LinkIcon },
    { href: "/subscriptions", label: "Subscriptions", icon: FileText },
    { href: "/payments", label: "Payments", icon: CreditCard },
    { href: "/attendance", label: "Attendance", icon: Calendar },
    { href: "/exams", label: "Exams", icon: ClipboardList },
    { href: "/exam-results", label: "Results", icon: ClipboardList },
    { href: "/homework", label: "Homework", icon: BookOpen },
    { href: "/leads", label: "Leads", icon: Briefcase },
    { href: "/announcements", label: "Announcements", icon: Megaphone },
    { href: "/settings/features", label: "Features", icon: Settings },
    { href: "/settings/users", label: "Users", icon: Users },
  ];

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-background overflow-hidden">
        <Sidebar className="border-r border-sidebar-border">
          <SidebarHeader className="p-4 flex items-center gap-3">
            <div className="bg-primary text-primary-foreground p-2 rounded-md">
              <GraduationCap size={24} className="text-secondary" />
            </div>
            <div className="font-bold text-lg text-sidebar-foreground truncate">Ahmed Elmasry</div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={location === item.href || location.startsWith(`${item.href}/`)}
                  >
                    <Link href={item.href} className="flex items-center gap-3 w-full p-3 rounded-md transition-colors">
                      <item.icon size={20} />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <div className="p-4 border-t border-sidebar-border mt-auto">
            <div className="flex items-center gap-3 mb-4 text-sidebar-foreground">
              <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-primary font-bold">
                {user?.name?.[0] || 'U'}
              </div>
              <div className="text-sm overflow-hidden text-ellipsis whitespace-nowrap">
                <div className="font-medium">{user?.name}</div>
                <div className="text-sidebar-foreground/70 text-xs">{user?.role}</div>
              </div>
            </div>
            <Button variant="outline" className="w-full justify-start text-sidebar-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent" onClick={logout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </Sidebar>
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="h-14 border-b bg-card flex items-center px-4 md:hidden">
            <SidebarTrigger />
          </header>
          <main className="flex-1 overflow-y-auto p-4 md:p-8">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
