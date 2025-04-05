
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const Index = () => {
  const { user } = useAuth();
  
  return (
    <div className="min-h-[calc(100vh-200px)] flex flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-white">
      <div className="text-center max-w-4xl px-4">
        <h1 className="text-4xl md:text-6xl font-bold text-blue-800 mb-6">
          Health Nexus
        </h1>
        <p className="text-xl md:text-2xl text-gray-600 mb-8">
          A complete hospital management system for efficient patient care and streamlined operations
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-12">
          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-semibold text-blue-700 mb-2">Patient Management</h3>
            <p className="text-gray-600 mb-4">Store and manage comprehensive patient records securely</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-semibold text-blue-700 mb-2">Appointment Scheduling</h3>
            <p className="text-gray-600 mb-4">Schedule and track patient appointments efficiently</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-semibold text-blue-700 mb-2">Health Data Tracking</h3>
            <p className="text-gray-600 mb-4">Record and visualize important health metrics over time</p>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row justify-center gap-4">
          {user ? (
            <Link to="/dashboard">
              <Button size="lg" className="min-w-40">
                Go to Dashboard
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/auth">
                <Button size="lg" className="min-w-40">
                  Sign In
                </Button>
              </Link>
              <Link to="/auth">
                <Button variant="outline" size="lg" className="min-w-40">
                  Create Account
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Index;
