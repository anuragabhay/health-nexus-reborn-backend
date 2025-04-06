import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/components/ui/use-toast';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DatePickerWrapper } from '@/components/ui/date-picker-wrapper';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  BarChart, 
  LineChart, 
  Bar, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { FileDown, PenLine, Download, Plus, Trash2, Heart, Weight, Droplets, Activity } from 'lucide-react';

type Patient = {
  id: string;
  first_name: string;
  last_name: string;
};

type DatabaseHealthData = {
  id: string;
  user_id: string;
  patient_id?: string | null;
  blood_pressure_systolic: number | null;
  blood_pressure_diastolic: number | null;
  heart_rate: number | null;
  weight: number | null;
  height: number | null;
  bmi: number | null;
  blood_sugar: number | null;
  cholesterol_total: number | null;
  cholesterol_hdl: number | null;
  cholesterol_ldl: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

type HealthData = {
  id: string;
  user_id: string;
  patient_id: string | null;
  patient_name?: string;
  blood_pressure_systolic: number | null;
  blood_pressure_diastolic: number | null;
  heart_rate: number | null;
  weight: number | null;
  height: number | null;
  bmi: number | null;
  blood_sugar: number | null;
  cholesterol_total: number | null;
  cholesterol_hdl: number | null;
  cholesterol_ldl: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

type HealthFormData = {
  id?: string;
  user_id: string | null;
  patient_id: string | null;
  blood_pressure_systolic: string | number;
  blood_pressure_diastolic: string | number;
  heart_rate: string | number;
  weight: string | number;
  height: string | number;
  bmi?: number | string;
  blood_sugar: string | number;
  cholesterol_total: string | number;
  cholesterol_hdl: string | number;
  cholesterol_ldl: string | number;
  notes: string;
  date: Date | undefined;
};

const HealthDataPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<string>("list-view");
  const [healthData, setHealthData] = useState<HealthData[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [formData, setFormData] = useState<HealthFormData>({
    user_id: user?.id || null,
    patient_id: null,
    blood_pressure_systolic: '',
    blood_pressure_diastolic: '',
    heart_rate: '',
    weight: '',
    height: '',
    blood_sugar: '',
    cholesterol_total: '',
    cholesterol_hdl: '',
    cholesterol_ldl: '',
    notes: '',
    date: new Date(),
  });
  const [isEditing, setIsEditing] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        user_id: user.id
      }));
    }
  }, [user]);

  const { isLoading, refetch } = useQuery({
    queryKey: ['health-data'],
    queryFn: async () => {
      if (!user) {
        console.log('No user found, skipping health data fetch');
        return [];
      }

      console.log('Fetching health data for user:', user.id);
      
      const { data: healthData, error: healthError } = await supabase
        .from('health_data')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (healthError) {
        console.error('Error fetching health data:', healthError);
        throw healthError;
      }

      console.log('Fetched health data:', healthData);
      
      const { data: patientsData, error: patientsError } = await supabase
        .from('patients')
        .select('id, first_name, last_name');
      
      if (patientsError) {
        console.error('Error fetching patients:', patientsError);
        throw patientsError;
      }
      
      setPatients(patientsData || []);
      
      const healthDataWithNames: HealthData[] = (healthData || []).map((record: DatabaseHealthData) => {
        const patient = patientsData?.find(p => p.id === (record.patient_id || record.user_id));
        return {
          ...record,
          patient_id: record.patient_id || record.user_id,
          patient_name: patient ? `${patient.first_name} ${patient.last_name}` : 'Unknown'
        };
      });
      
      setHealthData(healthDataWithNames);
      
      if (healthDataWithNames.length > 0) {
        const chartData = healthDataWithNames.map(record => ({
          name: new Date(record.created_at).toLocaleDateString('en-IN'),
          'Blood Pressure': record.blood_pressure_systolic,
          'Heart Rate': record.heart_rate,
          'Blood Sugar': record.blood_sugar,
          'Weight': record.weight,
          'BMI': record.bmi,
        })).reverse().slice(0, 7);
        
        setChartData(chartData);
      }
      
      return healthData;
    },
    enabled: !!user
  });

  const resetForm = () => {
    setFormData({
      user_id: user?.id || null,
      patient_id: null,
      blood_pressure_systolic: '',
      blood_pressure_diastolic: '',
      heart_rate: '',
      weight: '',
      height: '',
      blood_sugar: '',
      cholesterol_total: '',
      cholesterol_hdl: '',
      cholesterol_ldl: '',
      notes: '',
      date: new Date(),
    });
    setIsEditing(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updatedData = { ...prev, [name]: value };
      
      if ((name === 'height' || name === 'weight') && 
          updatedData.height && 
          updatedData.weight && 
          parseFloat(updatedData.height.toString()) > 0) {
        const heightInMeters = parseFloat(updatedData.height.toString()) / 100;
        const weightInKg = parseFloat(updatedData.weight.toString());
        const bmi = weightInKg / (heightInMeters * heightInMeters);
        updatedData.bmi = bmi.toFixed(1);
      }
      
      return updatedData;
    });
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => {
      if (name === 'user_id') {
        return { ...prev, [name]: value, patient_id: value };
      }
      return { ...prev, [name]: value };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (!user) {
        toast({
          title: "Authentication Error",
          description: "You must be logged in to save health records",
          variant: "destructive",
        });
        return;
      }
      
      if (!formData.user_id) {
        setFormData(prev => ({ ...prev, user_id: user.id }));
      }

      console.log('Submitting health data with user_id:', formData.user_id);
      
      const dataToSubmit = {
        user_id: user.id,
        patient_id: formData.patient_id || null,
        blood_pressure_systolic: formData.blood_pressure_systolic ? Number(formData.blood_pressure_systolic) : null,
        blood_pressure_diastolic: formData.blood_pressure_diastolic ? Number(formData.blood_pressure_diastolic) : null,
        heart_rate: formData.heart_rate ? Number(formData.heart_rate) : null,
        weight: formData.weight ? Number(formData.weight) : null,
        height: formData.height ? Number(formData.height) : null,
        bmi: formData.bmi ? Number(formData.bmi) : null,
        blood_sugar: formData.blood_sugar ? Number(formData.blood_sugar) : null,
        cholesterol_total: formData.cholesterol_total ? Number(formData.cholesterol_total) : null,
        cholesterol_hdl: formData.cholesterol_hdl ? Number(formData.cholesterol_hdl) : null,
        cholesterol_ldl: formData.cholesterol_ldl ? Number(formData.cholesterol_ldl) : null,
        notes: formData.notes || null,
        created_at: formData.date ? new Date(formData.date).toISOString() : new Date().toISOString()
      };
      
      console.log('Data to submit:', dataToSubmit);
      
      if (isEditing && formData.id) {
        const { error } = await supabase
          .from('health_data')
          .update(dataToSubmit)
          .eq('id', formData.id)
          .eq('user_id', user.id);
        
        if (error) {
          console.error('Error updating health data:', error);
          throw error;
        }
        
        toast({
          title: "Success",
          description: "Health record updated successfully",
        });
      } else {
        const { error } = await supabase
          .from('health_data')
          .insert(dataToSubmit);
        
        if (error) {
          console.error('Error inserting health data:', error);
          throw error;
        }
        
        toast({
          title: "Success",
          description: "Health record added successfully",
        });
      }
      
      resetForm();
      setDialogOpen(false);
      refetch();
    } catch (error: any) {
      console.error('Form submission error:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleEdit = (record: HealthData) => {
    setFormData({
      id: record.id,
      user_id: record.user_id,
      patient_id: record.patient_id,
      blood_pressure_systolic: record.blood_pressure_systolic || '',
      blood_pressure_diastolic: record.blood_pressure_diastolic || '',
      heart_rate: record.heart_rate || '',
      weight: record.weight || '',
      height: record.height || '',
      bmi: record.bmi || '',
      blood_sugar: record.blood_sugar || '',
      cholesterol_total: record.cholesterol_total || '',
      cholesterol_hdl: record.cholesterol_hdl || '',
      cholesterol_ldl: record.cholesterol_ldl || '',
      notes: record.notes || '',
      date: record.created_at ? new Date(record.created_at) : undefined,
    });
    setIsEditing(true);
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    
    try {
      const { error } = await supabase
        .from('health_data')
        .delete()
        .eq('id', deleteId);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Health record deleted successfully",
      });
      
      refetch();
      setDeleteId(null);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const exportData = () => {
    if (healthData.length === 0) {
      toast({
        title: "No data",
        description: "There is no data to export.",
        variant: "destructive",
      });
      return;
    }
    
    const headers = [
      'Patient', 
      'Date', 
      'Systolic BP (mmHg)', 
      'Diastolic BP (mmHg)', 
      'Heart Rate (bpm)',
      'Weight (kg)',
      'Height (cm)',
      'BMI',
      'Blood Sugar (mg/dl)',
      'Cholesterol Total (mg/dl)',
      'HDL (mg/dl)',
      'LDL (mg/dl)',
      'Notes'
    ];
    
    const csvContent = 
      headers.join(',') + 
      '\n' + 
      healthData.map(record => {
        return [
          `"${record.patient_name || ''}"`,
          `"${new Date(record.created_at).toLocaleDateString('en-IN')}"`,
          record.blood_pressure_systolic || '',
          record.blood_pressure_diastolic || '',
          record.heart_rate || '',
          record.weight || '',
          record.height || '',
          record.bmi || '',
          record.blood_sugar || '',
          record.cholesterol_total || '',
          record.cholesterol_hdl || '',
          record.cholesterol_ldl || '',
          `"${record.notes || ''}"`
        ].join(',');
      }).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'health_records.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "Success",
      description: "Health records exported successfully",
    });
  };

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
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="patient_id">Patient</Label>
                    <Select
                      value={formData.user_id?.toString() || undefined}
                      onValueChange={(value) => handleSelectChange('user_id', value)}
                      disabled={isEditing}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a patient" />
                      </SelectTrigger>
                      <SelectContent>
                        {patients.map((patient) => (
                          <SelectItem key={patient.id} value={patient.id}>
                            {patient.first_name} {patient.last_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="date">Date of Recording</Label>
                    <DatePickerWrapper
                      date={formData.date}
                      setDate={(date) => 
                        setFormData(prev => ({ ...prev, date }))
                      }
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center">
                      <Heart className="h-4 w-4 mr-1 text-red-500" />
                      Blood Pressure (mmHg)
                    </Label>
                    <div className="flex gap-2 items-center">
                      <Input
                        type="number"
                        name="blood_pressure_systolic"
                        value={formData.blood_pressure_systolic}
                        onChange={handleInputChange}
                        placeholder="Systolic"
                      />
                      <span>/</span>
                      <Input
                        type="number"
                        name="blood_pressure_diastolic"
                        value={formData.blood_pressure_diastolic}
                        onChange={handleInputChange}
                        placeholder="Diastolic"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="flex items-center">
                      <Activity className="h-4 w-4 mr-1 text-blue-500" />
                      Heart Rate (bpm)
                    </Label>
                    <Input
                      type="number"
                      name="heart_rate"
                      value={formData.heart_rate}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center">
                      <Weight className="h-4 w-4 mr-1 text-green-500" />
                      Weight (kg)
                    </Label>
                    <Input
                      type="number"
                      step="0.1"
                      name="weight"
                      value={formData.weight}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Height (cm)</Label>
                    <Input
                      type="number"
                      step="0.1"
                      name="height"
                      value={formData.height}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>BMI</Label>
                    <Input
                      type="number"
                      step="0.1"
                      name="bmi"
                      value={formData.bmi}
                      readOnly
                      className="bg-muted"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center">
                      <Droplets className="h-4 w-4 mr-1 text-red-500" />
                      Blood Sugar (mg/dl)
                    </Label>
                    <Input
                      type="number"
                      name="blood_sugar"
                      value={formData.blood_sugar}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Cholesterol Total (mg/dl)</Label>
                    <Input
                      type="number"
                      name="cholesterol_total"
                      value={formData.cholesterol_total}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>HDL/LDL (mg/dl)</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        name="cholesterol_hdl"
                        value={formData.cholesterol_hdl}
                        onChange={handleInputChange}
                        placeholder="HDL"
                      />
                      <Input
                        type="number"
                        name="cholesterol_ldl"
                        value={formData.cholesterol_ldl}
                        onChange={handleInputChange}
                        placeholder="LDL"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="notes" className="flex items-center">
                    <PenLine className="h-4 w-4 mr-1" />
                    Notes
                  </Label>
                  <Input
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Additional notes"
                  />
                </div>
                
                <DialogFooter>
                  <Button type="submit">{isEditing ? 'Update' : 'Save'} Record</Button>
                </DialogFooter>
              </form>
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
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Blood Pressure</TableHead>
                  <TableHead>Heart Rate</TableHead>
                  <TableHead>Weight</TableHead>
                  <TableHead>BMI</TableHead>
                  <TableHead>Blood Sugar</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-10">Loading...</TableCell>
                  </TableRow>
                ) : healthData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-10">No health records found. Add your first record!</TableCell>
                  </TableRow>
                ) : (
                  healthData.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">{record.patient_name}</TableCell>
                      <TableCell>{new Date(record.created_at).toLocaleDateString('en-IN')}</TableCell>
                      <TableCell>
                        {record.blood_pressure_systolic && record.blood_pressure_diastolic 
                          ? `${record.blood_pressure_systolic}/${record.blood_pressure_diastolic} mmHg` 
                          : 'N/A'}
                      </TableCell>
                      <TableCell>{record.heart_rate ? `${record.heart_rate} bpm` : 'N/A'}</TableCell>
                      <TableCell>{record.weight ? `${record.weight} kg` : 'N/A'}</TableCell>
                      <TableCell>{record.bmi || 'N/A'}</TableCell>
                      <TableCell>{record.blood_sugar ? `${record.blood_sugar} mg/dl` : 'N/A'}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(record)}>
                            <PenLine className="h-4 w-4" />
                          </Button>
                          
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" onClick={() => setDeleteId(record.id)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This action cannot be undone. This will permanently delete the health record.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel onClick={() => setDeleteId(null)}>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
        
        <TabsContent value="charts" className="mt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Blood Pressure History</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={chartData}
                    margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`${value} mmHg`, 'Blood Pressure']} />
                    <Legend />
                    <Line type="monotone" dataKey="Blood Pressure" stroke="#8884d8" activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Heart Rate History</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={chartData}
                    margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`${value} bpm`, 'Heart Rate']} />
                    <Legend />
                    <Line type="monotone" dataKey="Heart Rate" stroke="#ff7300" activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Weight Trends</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={chartData}
                    margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`${value} kg`, 'Weight']} />
                    <Legend />
                    <Line type="monotone" dataKey="Weight" stroke="#82ca9d" activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Blood Sugar Trend</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={chartData}
                    margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`${value} mg/dl`, 'Blood Sugar']} />
                    <Legend />
                    <Line type="monotone" dataKey="Blood Sugar" stroke="#ff0000" activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default HealthDataPage;
