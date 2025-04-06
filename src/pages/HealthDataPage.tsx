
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

// Import our new components
import { useHealthData } from '@/hooks/useHealthData';
import { HealthDataForm } from '@/components/health-data/HealthDataForm';
import { HealthDataList } from '@/components/health-data/HealthDataList';
import { HealthDataCharts } from '@/components/health-data/HealthDataCharts';

const HealthDataPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<string>("list-view");
  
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
