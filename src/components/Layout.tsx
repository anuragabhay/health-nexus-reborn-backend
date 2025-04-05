
import { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";

export function Layout({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  
  const handleLogout = async () => {
    await signOut();
    navigate('/auth');
  };
  
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-blue-600">Health Nexus</Link>
          
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Health Nexus</SheetTitle>
                  <SheetDescription>Hospital Management System</SheetDescription>
                </SheetHeader>
                <div className="flex flex-col gap-4 mt-6">
                  {user ? (
                    <>
                      <Link to="/" className="py-2 px-4 rounded hover:bg-gray-100">Dashboard</Link>
                      <Link to="/patients" className="py-2 px-4 rounded hover:bg-gray-100">Patients</Link>
                      <Link to="/appointments" className="py-2 px-4 rounded hover:bg-gray-100">Appointments</Link>
                      <Link to="/health-data" className="py-2 px-4 rounded hover:bg-gray-100">Health Data</Link>
                      <Link to="/beds" className="py-2 px-4 rounded hover:bg-gray-100">Beds</Link>
                      <Link to="/wards" className="py-2 px-4 rounded hover:bg-gray-100">Wards</Link>
                      <Link to="/medications" className="py-2 px-4 rounded hover:bg-gray-100">Medications</Link>
                      <Link to="/lab-tests" className="py-2 px-4 rounded hover:bg-gray-100">Lab Tests</Link>
                      <Link to="/radiology" className="py-2 px-4 rounded hover:bg-gray-100">Radiology</Link>
                      {user.user_metadata?.role === 'admin' && (
                        <Link to="/admin/users" className="py-2 px-4 rounded hover:bg-gray-100">User Management</Link>
                      )}
                      <Button variant="destructive" onClick={handleLogout}>Sign Out</Button>
                    </>
                  ) : (
                    <Link to="/auth" className="py-2 px-4 rounded hover:bg-gray-100">Sign In</Link>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
          
          <div className="hidden md:flex items-center space-x-6">
            {user ? (
              <>
                <Link to="/" className="text-gray-600 hover:text-blue-600">Dashboard</Link>
                <Link to="/patients" className="text-gray-600 hover:text-blue-600">Patients</Link>
                <Link to="/appointments" className="text-gray-600 hover:text-blue-600">Appointments</Link>
                <Link to="/health-data" className="text-gray-600 hover:text-blue-600">Health Data</Link>
                <div className="relative group">
                  <button className="text-gray-600 hover:text-blue-600">More</button>
                  <div className="absolute left-0 mt-2 w-48 bg-white rounded-md shadow-lg hidden group-hover:block z-10">
                    <div className="py-1">
                      <Link to="/beds" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Beds</Link>
                      <Link to="/wards" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Wards</Link>
                      <Link to="/medications" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Medications</Link>
                      <Link to="/lab-tests" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Lab Tests</Link>
                      <Link to="/radiology" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Radiology</Link>
                      {user.user_metadata?.role === 'admin' && (
                        <Link to="/admin/users" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">User Management</Link>
                      )}
                    </div>
                  </div>
                </div>
                <Button variant="outline" onClick={handleLogout}>Sign Out</Button>
              </>
            ) : (
              <Link to="/auth" className="text-blue-600 hover:text-blue-800">Sign In</Link>
            )}
          </div>
        </div>
      </header>
      
      <main className="flex-grow container mx-auto px-4 py-6">
        {children}
      </main>
      
      <footer className="bg-gray-50 border-t border-gray-200 py-6">
        <div className="container mx-auto px-4">
          <p className="text-center text-gray-500 text-sm">© 2024 Health Nexus. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
