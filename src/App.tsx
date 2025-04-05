
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ThemeProvider } from "./providers/theme-provider";
import { ProtectedRoute, AdminRoute, AuthRoute } from "@/middleware/protect";
import { Layout } from "@/components/Layout";

import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import PatientsPage from "./pages/PatientsPage";
import AppointmentsPage from "./pages/AppointmentsPage";
import HealthDataPage from "./pages/HealthDataPage";
import LabsModule from "./pages/LabsModule";
import BillingPage from "./pages/BillingPage";
import EmergencyPage from "./pages/EmergencyPage";
import InpatientsPage from "./pages/InpatientsPage";
import OutpatientsPage from "./pages/OutpatientsPage";
import InventoryPage from "./pages/InventoryPage";
import StaffPage from "./pages/StaffPage";
import ReportsPage from "./pages/ReportsPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import FacilityManagement from "./pages/FacilityManagement";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="light" storageKey="health-nexus-theme">
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Layout><Dashboard /></Layout>} />
              <Route path="/auth" element={<AuthRoute />}>
                <Route index element={<AuthPage />} />
              </Route>
              
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
                <Route path="/patients" element={<Layout><PatientsPage /></Layout>} />
                <Route path="/appointments" element={<Layout><AppointmentsPage /></Layout>} />
                <Route path="/health-data" element={<Layout><HealthDataPage /></Layout>} />
                <Route path="/labs" element={<Layout><LabsModule /></Layout>} />
                <Route path="/facility-management" element={<Layout><FacilityManagement /></Layout>} />
                <Route path="/inpatients" element={<Layout><InpatientsPage /></Layout>} />
                <Route path="/outpatients" element={<Layout><OutpatientsPage /></Layout>} />
                <Route path="/emergency" element={<Layout><EmergencyPage /></Layout>} />
                <Route path="/billing" element={<Layout><BillingPage /></Layout>} />
                <Route path="/inventory" element={<Layout><InventoryPage /></Layout>} />
                <Route path="/staff" element={<Layout><StaffPage /></Layout>} />
                <Route path="/reports" element={<Layout><ReportsPage /></Layout>} />
                
                <Route path="/admin/users" element={<AdminRoute />}>
                  <Route index element={<Layout><AdminUsersPage /></Layout>} />
                </Route>
              </Route>
              
              <Route path="*" element={<Layout><NotFound /></Layout>} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
