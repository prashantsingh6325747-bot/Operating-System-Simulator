import {
  Home, Layers, Server, Terminal, Cpu, Clock, GitBranch,
  Lock, AlertTriangle, HardDrive, FileText, Disc,
  Monitor, Workflow, Database, Shield, Zap, Box, MessageSquare
} from "lucide-react";
import { NavLink } from "@/components/navlink";
import { useLocation } from "react-router-dom";
import { ThemeToggle } from "@/components/themetoggle";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";

const sections = [
  { title: "Home", url: "/", icon: Home },
  { title: "OS Types", url: "/os-types", icon: Layers },
  { title: "System Structure", url: "/system-structure", icon: Server },
  { title: "OS Services", url: "/os-services", icon: Shield },
  { title: "System Calls", url: "/system-calls", icon: Terminal },
  { title: "Kernel & Structure", url: "/kernel", icon: Box },
  { title: "Booting Process", url: "/booting", icon: Zap },
  { title: "Interrupts", url: "/interrupts", icon: AlertTriangle },
  { title: "Process Management", url: "/process-management", icon: Cpu },
  { title: "PCB & Context Switch", url: "/pcb", icon: Workflow },
  { title: "Process Scheduling", url: "/process-scheduling", icon: Clock },
  { title: "CPU Scheduling Sim", url: "/cpu-scheduling", icon: Monitor },
  { title: "Threads", url: "/threads", icon: GitBranch },
  { title: "Synchronization", url: "/synchronization", icon: Lock },
  { title: "Inter-Process Comm.", url: "/ipc", icon: MessageSquare },
  { title: "Deadlocks", url: "/deadlocks", icon: AlertTriangle },
  { title: "Memory Management", url: "/memory-management", icon: Database },
  { title: "Page Replacement", url: "/page-replacement", icon: FileText },
  { title: "Disk Scheduling", url: "/disk-scheduling", icon: Disc },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="p-4">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Monitor className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-sidebar-accent-foreground">OS Simulator</h2>
              <p className="text-[10px] text-sidebar-foreground">Learn Visually</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="flex justify-center">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Monitor className="h-4 w-4 text-primary-foreground" />
            </div>
          </div>
        )}
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Sections</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {sections.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={location.pathname === item.url}>
                    <NavLink to={item.url} end>
                      <item.icon className="h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-3">
        <div className="flex justify-center">
          <ThemeToggle />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
