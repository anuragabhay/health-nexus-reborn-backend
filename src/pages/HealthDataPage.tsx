
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { Button } from '@/components/ui/button';
import { Download, Plus } from 'lucide-react';

// Import components and hooks
import { useHealthData } from '@/hooks/useHealthData';
import { HealthDataForm } from '@/components/health-data/HealthDataForm';
import { HealthDataList } from '@/components/health-data/HealthDataList';
import { HealthDataCharts } from '@/components/health-data/HealthDataCharts';
import { supabase } from '@/integrations/supabase/client';
import { useEffect } from 'react';
import { toast } from '@/components/ui/use-toast';
import { useNavigate } from 'react-router-dom';

const HealthDataPage = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string>("list-view");
  
  useEffect(() => {
    // Redirect to login if not authenticated and done loading
    if (!authLoading && !user) {
      toast({
        title: "Authentication required",
        description: "Please log in to access health data",
        variant: "destructive",
      });
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);
  
  // If still loading auth or no user, return loading state
  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Loading...</h2>
          <p className="text-muted-foreground">Please wait while we verify your authentication</p>
        </div>
      </div>
    );
  }
  
  const {
    healthData,
    patients,
    formData,
    setFormData,
    isLoading,
    isEditing,
    dialogOpen,
    setDialogOpen,
    chartData,
    resetForm,
    handleSubmit,
    handleEdit,
    handleDelete,
    exportData
  } = useHealthData();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Health Data</h1>
          <p className="text-muted-foreground">
            View and manage patient health records.
          </p>
        </div>
        
        <div className="flex space-x-2">
          <Button variant="outline" onClick={exportData}>
            <Download className="mr-2 h-4 w-4" />
            Export Data
          </Button>
          
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="mr-2 h-4 w-4" />
                Add New Record
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{isEditing ? 'Edit Health Record' : 'Add New Health Record'}</DialogTitle>
                <DialogDescription>
                  {isEditing 
                    ? 'Update the health measurement details.' 
                    : 'Enter the health measurement details for the patient.'}
                </DialogDescription>
              </DialogHeader>
              
              <HealthDataForm
                formData={formData}
                setFormData={setFormData}
                isEditing={isEditing}
                patients={patients}
                onSubmit={handleSubmit}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      <Tabs defaultValue="list-view" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="grid w-60 grid-cols-2 mb-4">
          <TabsTrigger value="list-view">List View</TabsTrigger>
          <TabsTrigger value="charts">Charts</TabsTrigger>
        </TabsList>
        
        <TabsContent value="list-view" className="mt-0">
          <HealthDataList
            healthData={healthData}
            isLoading={isLoading}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </TabsContent>
        
        <TabsContent value="charts" className="mt-0">
          <HealthDataCharts chartData={chartData} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default HealthDataPage;
