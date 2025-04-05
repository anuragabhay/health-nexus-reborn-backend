import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { 
  Plus,
  Pencil,
  Trash2,
  LineChart as LineChartIcon
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface HealthData {
  id: string;
  user_id: string;
  blood_pressure_systolic: number | null;
  blood_pressure_diastolic: number | null;
  heart_rate: number | null;
  blood_sugar: number | null;
  cholesterol_total: number | null;
  cholesterol_hdl: number | null;
  cholesterol_ldl: number | null;
  weight: number | null;
  height: number | null;
  bmi: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

const HealthDataPage = () => {
  const { user } = useAuth();
  const [healthData, setHealthData] = useState<HealthData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedHealthData, setSelectedHealthData] = useState<HealthData | null>(null);
  const [activeTab, setActiveTab] = useState('list');
  
  const [formData, setFormData] = useState({
    blood_pressure_systolic: '',
    blood_pressure_diastolic: '',
    heart_rate: '',
    blood_sugar: '',
    cholesterol_total: '',
    cholesterol_hdl: '',
    cholesterol_ldl: '',
    weight: '',
    height: '',
    bmi: '',
    notes: ''
  });

  const fetchHealthData = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('health_data')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      setHealthData(data as HealthData[] || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchHealthData();
      
      // Set up realtime subscription
      const subscription = supabase
        .channel('public:health_data')
        .on('postgres_changes', 
          { event: '*', schema: 'public', table: 'health_data', filter: `user_id=eq.${user.id}` },
          (payload) => {
            fetchHealthData();
          }
        )
        .subscribe();
        
      return () => {
        supabase.removeChannel(subscription);
      };
    }
  }, [user]);

  const calculateBMI = (weight: string, height: string) => {
    const weightVal = parseFloat(weight);
    const heightVal = parseFloat(height);
    
    if (weightVal > 0 && heightVal > 0) {
      // Convert height from cm to meters
      const heightInMeters = heightVal / 100;
      // Calculate BMI
      const bmi = weightVal / (heightInMeters * heightInMeters);
      return bmi.toFixed(1);
    }
    return '';
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    let updatedFormData = {
      ...formData,
      [name]: value
    };
    
    // Auto-calculate BMI if weight and height are available
    if (name === 'weight' || name === 'height') {
      const bmi = calculateBMI(
        name === 'weight' ? value : formData.weight,
        name === 'height' ? value : formData.height
      );
      
      if (bmi) {
        updatedFormData.bmi = bmi;
      }
    }
    
    setFormData(updatedFormData);
  };

  const resetForm = () => {
    setFormData({
      blood_pressure_systolic: '',
      blood_pressure_diastolic: '',
      heart_rate: '',
      blood_sugar: '',
      cholesterol_total: '',
      cholesterol_hdl: '',
      cholesterol_ldl: '',
      weight: '',
      height: '',
      bmi: '',
      notes: ''
    });
  };

  const handleAddHealthData = async () => {
    if (!user) return;
    
    try {
      // Convert empty strings to null for numeric fields
      const dataToInsert = {
        user_id: user.id,
        blood_pressure_systolic: formData.blood_pressure_systolic ? parseFloat(formData.blood_pressure_systolic) : null,
        blood_pressure_diastolic: formData.blood_pressure_diastolic ? parseFloat(formData.blood_pressure_diastolic) : null,
        heart_rate: formData.heart_rate ? parseFloat(formData.heart_rate) : null,
        blood_sugar: formData.blood_sugar ? parseFloat(formData.blood_sugar) : null,
        cholesterol_total: formData.cholesterol_total ? parseFloat(formData.cholesterol_total) : null,
        cholesterol_hdl: formData.cholesterol_hdl ? parseFloat(formData.cholesterol_hdl) : null,
        cholesterol_ldl: formData.cholesterol_ldl ? parseFloat(formData.cholesterol_ldl) : null,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        height: formData.height ? parseFloat(formData.height) : null,
        bmi: formData.bmi ? parseFloat(formData.bmi) : null,
        notes: formData.notes || null
      };
      
      const { error } = await supabase
        .from('health_data')
        .insert([dataToInsert]);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Health data added successfully",
      });
      
      setIsAddDialogOpen(false);
      resetForm();
      fetchHealthData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleEditHealthData = async () => {
    if (!selectedHealthData) return;
    
    try {
      // Convert empty strings to null for numeric fields
      const dataToUpdate = {
        blood_pressure_systolic: formData.blood_pressure_systolic ? parseFloat(formData.blood_pressure_systolic) : null,
        blood_pressure_diastolic: formData.blood_pressure_diastolic ? parseFloat(formData.blood_pressure_diastolic) : null,
        heart_rate: formData.heart_rate ? parseFloat(formData.heart_rate) : null,
        blood_sugar: formData.blood_sugar ? parseFloat(formData.blood_sugar) : null,
        cholesterol_total: formData.cholesterol_total ? parseFloat(formData.cholesterol_total) : null,
        cholesterol_hdl: formData.cholesterol_hdl ? parseFloat(formData.cholesterol_hdl) : null,
        cholesterol_ldl: formData.cholesterol_ldl ? parseFloat(formData.cholesterol_ldl) : null,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        height: formData.height ? parseFloat(formData.height) : null,
        bmi: formData.bmi ? parseFloat(formData.bmi) : null,
        notes: formData.notes || null
      };
      
      const { error } = await supabase
        .from('health_data')
        .update(dataToUpdate)
        .eq('id', selectedHealthData.id);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Health data updated successfully",
      });
      
      setIsEditDialogOpen(false);
      setSelectedHealthData(null);
      fetchHealthData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDeleteHealthData = async () => {
    if (!selectedHealthData) return;
    
    try {
      const { error } = await supabase
        .from('health_data')
        .delete()
        .eq('id', selectedHealthData.id);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Health data deleted successfully",
      });
      
      setIsDeleteDialogOpen(false);
      setSelectedHealthData(null);
      fetchHealthData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const openEditDialog = (data: HealthData) => {
    setSelectedHealthData(data);
    setFormData({
      blood_pressure_systolic: data.blood_pressure_systolic?.toString() || '',
      blood_pressure_diastolic: data.blood_pressure_diastolic?.toString() || '',
      heart_rate: data.heart_rate?.toString() || '',
      blood_sugar: data.blood_sugar?.toString() || '',
      cholesterol_total: data.cholesterol_total?.toString() || '',
      cholesterol_hdl: data.cholesterol_hdl?.toString() || '',
      cholesterol_ldl: data.cholesterol_ldl?.toString() || '',
      weight: data.weight?.toString() || '',
      height: data.height?.toString() || '',
      bmi: data.bmi?.toString() || '',
      notes: data.notes || ''
    });
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (data: HealthData) => {
    setSelectedHealthData(data);
    setIsDeleteDialogOpen(true);
  };

  // Prepare chart data
  const prepareChartData = () => {
    return [...healthData]
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .map(data => ({
        date: new Date(data.created_at).toLocaleDateString(),
        systolic: data.blood_pressure_systolic,
        diastolic: data.blood_pressure_diastolic,
        heartRate: data.heart_rate,
        bloodSugar: data.blood_sugar,
        total: data.cholesterol_total,
        hdl: data.cholesterol_hdl,
        ldl: data.cholesterol_ldl,
        weight: data.weight,
        bmi: data.bmi
      }));
  };

  const chartData = prepareChartData();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Health Data</h1>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus size={16} /> Add New Record
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle>Add Health Data</DialogTitle>
              <DialogDescription>
                Record your health metrics
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="blood_pressure_systolic">Blood Pressure (Systolic)</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="blood_pressure_systolic"
                      name="blood_pressure_systolic"
                      type="number"
                      value={formData.blood_pressure_systolic}
                      onChange={handleChange}
                    />
                    <span className="text-sm text-gray-500">mmHg</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="blood_pressure_diastolic">Blood Pressure (Diastolic)</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="blood_pressure_diastolic"
                      name="blood_pressure_diastolic"
                      type="number"
                      value={formData.blood_pressure_diastolic}
                      onChange={handleChange}
                    />
                    <span className="text-sm text-gray-500">mmHg</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="heart_rate">Heart Rate</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="heart_rate"
                      name="heart_rate"
                      type="number"
                      value={formData.heart_rate}
                      onChange={handleChange}
                    />
                    <span className="text-sm text-gray-500">bpm</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="blood_sugar">Blood Sugar</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="blood_sugar"
                      name="blood_sugar"
                      type="number"
                      value={formData.blood_sugar}
                      onChange={handleChange}
                    />
                    <span className="text-sm text-gray-500">mg/dL</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cholesterol_total">Total Cholesterol</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="cholesterol_total"
                      name="cholesterol_total"
                      type="number"
                      value={formData.cholesterol_total}
                      onChange={handleChange}
                    />
                    <span className="text-sm text-gray-500">mg/dL</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cholesterol_hdl">HDL</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="cholesterol_hdl"
                      name="cholesterol_hdl"
                      type="number"
                      value={formData.cholesterol_hdl}
                      onChange={handleChange}
                    />
                    <span className="text-sm text-gray-500">mg/dL</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cholesterol_ldl">LDL</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="cholesterol_ldl"
                      name="cholesterol_ldl"
                      type="number"
                      value={formData.cholesterol_ldl}
                      onChange={handleChange}
                    />
                    <span className="text-sm text-gray-500">mg/dL</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="weight">Weight</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="weight"
                      name="weight"
                      type="number"
                      value={formData.weight}
                      onChange={handleChange}
                    />
                    <span className="text-sm text-gray-500">kg</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="height">Height</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="height"
                      name="height"
                      type="number"
                      value={formData.height}
                      onChange={handleChange}
                    />
                    <span className="text-sm text-gray-500">cm</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bmi">BMI</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="bmi"
                      name="bmi"
                      readOnly
                      value={formData.bmi}
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddHealthData}>Save Record</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      
      <Tabs defaultValue="list" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="list">List View</TabsTrigger>
          <TabsTrigger value="chart">Charts</TabsTrigger>
        </TabsList>
        
        <TabsContent value="list" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Health Records</CardTitle>
              <CardDescription>
                View and manage your health data
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex justify-center items-center h-64">
                  Loading health data...
                </div>
              ) : healthData.length === 0 ? (
                <div className="flex justify-center items-center h-64 text-muted-foreground">
                  No health records found. Add a new record to get started.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Blood Pressure</TableHead>
                      <TableHead>Heart Rate</TableHead>
                      <TableHead>Blood Sugar</TableHead>
                      <TableHead>Weight</TableHead>
                      <TableHead>BMI</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {healthData.map((data) => (
                      <TableRow key={data.id}>
                        <TableCell>
                          {new Date(data.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {data.blood_pressure_systolic && data.blood_pressure_diastolic ? 
                            `${data.blood_pressure_systolic}/${data.blood_pressure_diastolic} mmHg` : 
                            'N/A'}
                        </TableCell>
                        <TableCell>
                          {data.heart_rate ? `${data.heart_rate} bpm` : 'N/A'}
                        </TableCell>
                        <TableCell>
                          {data.blood_sugar ? `${data.blood_sugar} mg/dL` : 'N/A'}
                        </TableCell>
                        <TableCell>
                          {data.weight ? `${data.weight} kg` : 'N/A'}
                        </TableCell>
                        <TableCell>
                          {data.bmi || 'N/A'}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => openEditDialog(data)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => openDeleteDialog(data)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="chart" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LineChartIcon className="h-5 w-5" />
                  Blood Pressure Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Line 
                          type="monotone" 
                          dataKey="systolic" 
                          name="Systolic" 
                          stroke="#0077B6" 
                          strokeWidth={2} 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="diastolic" 
                          name="Diastolic" 
                          stroke="#00B4D8" 
                          strokeWidth={2} 
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex justify-center items-center h-full text-muted-foreground">
                      No data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LineChartIcon className="h-5 w-5" />
                  Heart Rate & Blood Sugar
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Line 
                          type="monotone" 
                          dataKey="heartRate" 
                          name="Heart Rate" 
                          stroke="#0077B6" 
                          strokeWidth={2} 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="bloodSugar" 
                          name="Blood Sugar" 
                          stroke="#00B4D8" 
                          strokeWidth={2} 
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex justify-center items-center h-full text-muted-foreground">
                      No data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LineChartIcon className="h-5 w-5" />
                  Cholesterol Levels
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Line 
                          type="monotone" 
                          dataKey="total" 
                          name="Total" 
                          stroke="#0077B6" 
                          strokeWidth={2} 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="hdl" 
                          name="HDL" 
                          stroke="#00B4D8" 
                          strokeWidth={2} 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="ldl" 
                          name="LDL" 
                          stroke="#90E0EF" 
                          strokeWidth={2} 
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex justify-center items-center h-full text-muted-foreground">
                      No data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LineChartIcon className="h-5 w-5" />
                  Weight & BMI
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Line 
                          type="monotone" 
                          dataKey="weight" 
                          name="Weight (kg)" 
                          stroke="#0077B6" 
                          strokeWidth={2} 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="bmi" 
                          name="BMI" 
                          stroke="#00B4D8" 
                          strokeWidth={2} 
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex justify-center items-center h-full text-muted-foreground">
                      No data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
      
      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit Health Data</DialogTitle>
            <DialogDescription>
              Update your health metrics
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_blood_pressure_systolic">Blood Pressure (Systolic)</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="edit_blood_pressure_systolic"
                    name="blood_pressure_systolic"
                    type="number"
                    value={formData.blood_pressure_systolic}
                    onChange={handleChange}
                  />
                  <span className="text-sm text-gray-500">mmHg</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_blood_pressure_diastolic">Blood Pressure (Diastolic)</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="edit_blood_pressure_diastolic"
                    name="blood_pressure_diastolic"
                    type="number"
                    value={formData.blood_pressure_diastolic}
                    onChange={handleChange}
                  />
                  <span className="text-sm text-gray-500">mmHg</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_heart_rate">Heart Rate</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="edit_heart_rate"
                    name="heart_rate"
                    type="number"
                    value={formData.heart_rate}
                    onChange={handleChange}
                  />
                  <span className="text-sm text-gray-500">bpm</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_blood_sugar">Blood Sugar</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="edit_blood_sugar"
                    name="blood_sugar"
                    type="number"
                    value={formData.blood_sugar}
                    onChange={handleChange}
                  />
                  <span className="text-sm text-gray-500">mg/dL</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_cholesterol_total">Total Cholesterol</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="edit_cholesterol_total"
                    name="cholesterol_total"
                    type="number"
                    value={formData.cholesterol_total}
                    onChange={handleChange}
                  />
                  <span className="text-sm text-gray-500">mg/dL</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_cholesterol_hdl">HDL</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="edit_cholesterol_hdl"
                    name="cholesterol_hdl"
                    type="number"
                    value={formData.cholesterol_hdl}
                    onChange={handleChange}
                  />
                  <span className="text-sm text-gray-500">mg/dL</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_cholesterol_ldl">LDL</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="edit_cholesterol_ldl"
                    name="cholesterol_ldl"
                    type="number"
                    value={formData.cholesterol_ldl}
                    onChange={handleChange}
                  />
                  <span className="text-sm text-gray-500">mg/dL</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_weight">Weight</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="edit_weight"
                    name="weight"
                    type="number"
                    value={formData.weight}
                    onChange={handleChange}
                  />
                  <span className="text-sm text-gray-500">kg</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_height">Height</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="edit_height"
                    name="height"
                    type="number"
                    value={formData.height}
                    onChange={handleChange}
                  />
                  <span className="text-sm text-gray-500">cm</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_bmi">BMI</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="edit_bmi"
                    name="bmi"
                    readOnly
                    value={formData.bmi}
                  />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit_notes">Notes</Label>
              <Textarea
                id="edit_notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleEditHealthData}>Update Record</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this health record? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteHealthData}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HealthDataPage;
