
import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { 
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  Calendar, 
  Activity, 
  Layers, 
  Bed, 
  Building2, 
  TestTube, 
  PlusCircle, 
  ShieldAlert, 
  Clipboard, 
  UserPlus, 
  FileText, 
  Package, 
  CreditCard, 
  User, 
  LogOut,
  Settings
} from "lucide-react";

export function Layout({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  
  const handleLogout = async () => {
    await signOut();
    navigate('/auth');
  };
  
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full">
        {user && (
          <Sidebar>
            <SidebarHeader>
              <div className="flex items-center gap-2 px-4 py-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600">
                  <span className="text-lg font-semibold text-white">HN</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-lg font-bold text-sidebar-foreground">Health Nexus</span>
                  <span className="text-xs text-sidebar-foreground/60">HMS Platform</span>
                </div>
              </div>
            </SidebarHeader>
            
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>Main</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <SidebarMenuButton asChild>
                        <a href="/" className="flex items-center">
                          <Layers size={18} />
                          <span>Dashboard</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    
                    <SidebarMenuItem>
                      <SidebarMenuButton asChild>
                        <a href="/patients" className="flex items-center">
                          <Users size={18} />
                          <span>Patients</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    
                    <SidebarMenuItem>
                      <SidebarMenuButton asChild>
                        <a href="/appointments" className="flex items-center">
                          <Calendar size={18} />
                          <span>Appointments</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    
                    <SidebarMenuItem>
                      <SidebarMenuButton asChild>
                        <a href="/health-data" className="flex items-center">
                          <Activity size={18} />
                          <span>Health Data</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
              
              <SidebarGroup>
                <SidebarGroupLabel>Departments</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <SidebarMenuButton asChild>
                        <a href="/inpatients" className="flex items-center">
                          <Bed size={18} />
                          <span>Inpatients (IPD)</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    
                    <SidebarMenuItem>
                      <SidebarMenuButton asChild>
                        <a href="/outpatients" className="flex items-center">
                          <UserPlus size={18} />
                          <span>Outpatients (OPD)</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    
                    <SidebarMenuItem>
                      <SidebarMenuButton asChild>
                        <a href="/emergency" className="flex items-center">
                          <ShieldAlert size={18} />
                          <span>Emergency</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    
                    <SidebarMenuItem>
                      <SidebarMenuButton asChild>
                        <a href="/radiology" className="flex items-center">
                          <PlusCircle size={18} />
                          <span>Radiology</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    
                    <SidebarMenuItem>
                      <SidebarMenuButton asChild>
                        <a href="/lab-tests" className="flex items-center">
                          <TestTube size={18} />
                          <span>Laboratory</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    
                    <SidebarMenuItem>
                      <SidebarMenuButton asChild>
                        <a href="/wards" className="flex items-center">
                          <Building2 size={18} />
                          <span>Wards</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
              
              <SidebarGroup>
                <SidebarGroupLabel>Administration</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <SidebarMenuButton asChild>
                        <a href="/billing" className="flex items-center">
                          <CreditCard size={18} />
                          <span>Billing</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    
                    <SidebarMenuItem>
                      <SidebarMenuButton asChild>
                        <a href="/inventory" className="flex items-center">
                          <Package size={18} />
                          <span>Inventory</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    
                    <SidebarMenuItem>
                      <SidebarMenuButton asChild>
                        <a href="/staff" className="flex items-center">
                          <User size={18} />
                          <span>Staff</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    
                    <SidebarMenuItem>
                      <SidebarMenuButton asChild>
                        <a href="/reports" className="flex items-center">
                          <FileText size={18} />
                          <span>Reports</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    
                    {user?.user_metadata?.role === 'admin' && (
                      <SidebarMenuItem>
                        <SidebarMenuButton asChild>
                          <a href="/admin/users" className="flex items-center">
                            <Settings size={18} />
                            <span>Administration</span>
                          </a>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>
            
            <SidebarFooter>
              <div className="flex flex-col gap-2 p-4">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                    <User size={16} className="text-gray-600" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{user?.email}</span>
                    <span className="text-xs text-gray-500">{user?.user_metadata?.role || 'User'}</span>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={handleLogout} className="w-full">
                  <LogOut size={16} className="mr-2" />
                  Sign Out
                </Button>
              </div>
            </SidebarFooter>
          </Sidebar>
        )}
        
        <div className="flex-1 flex flex-col">
          <main className={user ? "flex-grow p-6" : "flex-grow container mx-auto px-4 py-6"}>
            {children}
          </main>
          
          <footer className="bg-gray-50 border-t border-gray-200 py-4 px-6">
            <p className="text-center text-gray-500 text-sm">© 2024 Health Nexus. All rights reserved.</p>
          </footer>
        </div>
      </div>
    </SidebarProvider>
  );
}
