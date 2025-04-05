
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Laptop, Sun, Moon } from "lucide-icons";
import {
  BarChart3,
  BedDouble,
  Building2,
  Calendar,
  ClipboardList,
  CreditCard,
  Home,
  LogOut,
  PackageOpen,
  StickyNote,
  TestTube,
  UserRound,
  Users,
} from "lucide-react";

interface SidebarItemProps {
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  title: string;
  to: string;
  active?: boolean;
}

function SidebarItem({ icon: Icon, title, to, active }: SidebarItemProps) {
  return (
    <Link
      to={to}
      className={cn(
        "flex items-center space-x-3 rounded-md px-3 py-2 text-sm font-medium transition-all hover:bg-accent hover:text-accent-foreground",
        active ? "bg-accent/50 text-accent-foreground" : "transparent"
      )}
    >
      <Icon className="h-5 w-5" />
      <span>{title}</span>
    </Link>
  );
}

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { logout } = useAuth();
  const location = useLocation();

  return (
    <div className="flex min-h-screen bg-muted/40 dark:bg:background">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-52 flex-col border-r bg-card px-3 py-4 md:flex">
        <div className="flex items-center gap-2 px-2 mb-8">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white font-semibold">
            HN
          </span>
          <span className="text-lg font-semibold">Health Nexus</span>
        </div>

        <div className="space-y-4 flex-1">
          <div className="px-3 py-1">
            <h2 className="mb-2 text-xs font-semibold tracking-tight text-muted-foreground">
              Main
            </h2>
            <div className="space-y-1">
              <SidebarItem 
                icon={Home} 
                title="Dashboard" 
                to="/dashboard" 
                active={location.pathname === "/dashboard" || location.pathname === "/"} 
              />
              <SidebarItem 
                icon={UserRound} 
                title="Patients" 
                to="/patients" 
                active={location.pathname === "/patients"} 
              />
              <SidebarItem 
                icon={Calendar} 
                title="Appointments" 
                to="/appointments" 
                active={location.pathname === "/appointments"} 
              />
              <SidebarItem 
                icon={ClipboardList} 
                title="Health Data" 
                to="/health-data" 
                active={location.pathname === "/health-data"} 
              />
            </div>
          </div>
          
          <div className="px-3 py-1">
            <h2 className="mb-2 text-xs font-semibold tracking-tight text-muted-foreground">
              Departments
            </h2>
            <div className="space-y-1">
              <SidebarItem 
                icon={BedDouble} 
                title="Inpatients (IPD)" 
                to="/inpatients" 
                active={location.pathname === "/inpatients"} 
              />
              <SidebarItem 
                icon={UserRound} 
                title="Outpatients (OPD)" 
                to="/outpatients" 
                active={location.pathname === "/outpatients"} 
              />
              <SidebarItem 
                icon={StickyNote} 
                title="Emergency" 
                to="/emergency" 
                active={location.pathname === "/emergency"} 
              />
              <SidebarItem 
                icon={TestTube} 
                title="Laboratory & Radiology" 
                to="/labs" 
                active={location.pathname === "/labs" || location.pathname === "/laboratory" || location.pathname === "/radiology"} 
              />
              <SidebarItem 
                icon={Building2} 
                title="Facility Management" 
                to="/facility-management" 
                active={location.pathname === "/facility-management" || location.pathname === "/wards"} 
              />
            </div>
          </div>
          
          <div className="px-3 py-1">
            <h2 className="mb-2 text-xs font-semibold tracking-tight text-muted-foreground">
              Administration
            </h2>
            <div className="space-y-1">
              <SidebarItem 
                icon={CreditCard} 
                title="Billing" 
                to="/billing" 
                active={location.pathname === "/billing"} 
              />
              <SidebarItem 
                icon={PackageOpen} 
                title="Inventory" 
                to="/inventory" 
                active={location.pathname === "/inventory"} 
              />
              <SidebarItem 
                icon={Users} 
                title="Staff" 
                to="/staff" 
                active={location.pathname === "/staff"} 
              />
              <SidebarItem 
                icon={BarChart3} 
                title="Reports" 
                to="/reports" 
                active={location.pathname === "/reports"} 
              />
            </div>
          </div>
        </div>
        
        <div className="flex flex-col gap-2 mt-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
                {/* First letter of username */}
                <span className="text-xs">A</span>
              </div>
              <div>
                <p className="text-xs font-medium">User</p>
                <p className="text-xs text-muted-foreground">Admin</p>
              </div>
            </div>
            <ThemeToggle />
          </div>
          <Button variant="outline" size="sm" className="mt-2" onClick={logout}>
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
          <div className="mt-1 text-center text-xs text-muted-foreground">
            © 2024 Health Nexus
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 md:pl-52">
        <div className="container max-w-screen-2xl p-4 md:p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
