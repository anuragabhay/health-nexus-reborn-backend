
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/components/ui/toast';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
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
import { Textarea } from '@/components/ui/textarea';
import { DatePicker } from '@/components/ui/date-picker';
import { TestTube, XRay, FileDown, Download, Pencil, Trash2, PlusCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type LabTest = {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
  created_at: string;
  updated_at: string;
};

type RadiologyExam = {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
  created_at: string;
  updated_at: string;
};

type OrderFormData = {
  id?: string;
  name: string;
  description: string;
  price: string | number;
  patient_id: string | null;
  prescribed_by: string;
  prescribed_date: Date | undefined;
  test_type: string;
};

type Patient = {
  id: string;
  first_name: string;
  last_name: string;
};

type Doctor = {
  id: string;
  name: string;
};

const LabsModule = () => {
  const { user } = useAuth();
  const [labTests, setLabTests] = useState<LabTest[]>([]);
  const [radioExams, setRadioExams] = useState<RadiologyExam[]>([]);
  const [formData, setFormData] = useState<OrderForm>({
    id: '',
    name: '',
    description: '',
    price: '',
    patient_id: null,
    prescribed_by: '',
    prescribed_date: undefined,
    test_type: 'lab'
  });
  const [isEditing, setIsEditing] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("lab-tests");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [predefinedTests, setPredefinedTests] = useState([
    { id: '1', name: 'Complete Blood Count', price: 1200, type: 'lab' },
    { id: '2', name: 'Liver Function Test', price: 1500, type: 'lab' },
    { id: '3', name: 'Kidney Function Test', price: 1300, type: 'lab' },
    { id: '4', name: 'Lipid Profile', price: 1600, type: 'lab' },
    { id: '5', name: 'Thyroid Profile', price: 1800, type: 'lab' },
    { id: '6', name: 'Blood Sugar Fasting', price: 800, type: 'lab' },
    { id: '7', name: 'X-Ray Chest', price: 800, type: 'radiology' },
    { id: '8', name: 'X-Ray Spine', price: 1000, type: 'radiology' },
    { id: '9', name: 'CT Scan Brain', price: 4500, type: 'radiology' },
    { id: '10', name: 'MRI Brain', price: 8000, type: 'radiology' },
    { id: '11', name: 'Ultrasound Abdomen', price: 2000, type: 'radiology' },
    { id: '12', name: 'ECG', price: 500, type: 'lab' },
  ]);

  // Fetch lab tests
  const { isLoading: isLoadingTests, refetch: refetchTests } = useQuery({
    queryKey: ['lab-tests'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lab_tests')
        .select('*')
        .order('name');
      
      if (error) throw error;
      setLabTests(data || []);
      return data;
    }
  });

  // Fetch radiology exams
  const { isLoading: isLoadingExams, refetch: refetchExams } = useQuery({
    queryKey: ['radiology-exams'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('radiology_exams')
        .select('*')
        .order('name');
      
      if (error) throw error;
      setRadioExams(data || []);
      return data;
    }
  });

  // Fetch patients
  const { isLoading: isLoadingPatients } = useQuery({
    queryKey: ['patients'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('patients')
        .select('id, first_name, last_name')
        .order('last_name');
      
      if (error) throw error;
      setPatients(data || []);
      return data;
    }
  });

  // Mock data for doctors
  React.useEffect(() => {
    setDoctors([
      { id: '1', name: 'Dr. Sharma' },
      { id: '2', name: 'Dr. Patel' },
      { id: '3', name: 'Dr. Gupta' },
      { id: '4', name: 'Dr. Singh' },
      { id: '5', name: 'Dr. Kumar' },
    ]);
  }, []);

  const resetForm = () => {
    setFormData({
      id: '',
      name: '',
      description: '',
      price: '',
      patient_id: null,
      prescribed_by: '',
      prescribed_date: undefined,
      test_type: 'lab'
    });
    setIsEditing(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));

    // If selecting a predefined test, populate other fields
    if (name === 'name') {
      const selected = predefinedTests.find(test => test.name === value);
      if (selected) {
        setFormData(prev => ({ 
          ...prev, 
          name: selected.name,
          price: selected.price,
          test_type: selected.type
        }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const table = formData.test_type === 'lab' ? 'lab_tests' : 'radiology_exams';
      
      const dataToSubmit = {
        name: formData.name,
        description: formData.description || null,
        price: formData.price ? parseFloat(formData.price.toString()) : null,
        patient_id: formData.patient_id || null,
        prescribed_by: formData.prescribed_by || null,
        prescribed_date: formData.prescribed_date || new Date().toISOString()
      };
      
      if (isEditing && formData.id) {
        const { error } = await supabase
          .from(table)
          .update(dataToSubmit)
          .eq('id', formData.id);
        
        if (error) throw error;
        
        toast({
          title: "Success",
          description: formData.test_type === 'lab' ? "Lab test updated successfully" : "Radiology exam updated successfully",
        });
      } else {
        const { error } = await supabase
          .from(table)
          .insert(dataToSubmit);
        
        if (error) throw error;
        
        toast({
          title: "Success",
          description: formData.test_type === 'lab' ? "Lab test added successfully" : "Radiology exam added successfully",
        });
      }
      
      // Refresh data
      if (formData.test_type === 'lab') {
        refetchTests();
      } else {
        refetchExams();
      }
      
      // Reset form and close dialog
      resetForm();
      setDialogOpen(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleEdit = (item: LabTest | RadiologyExam, type: string) => {
    setFormData({
      id: item.id,
      name: item.name,
      description: item.description || '',
      price: item.price || '',
      patient_id: null, // This would be populated with actual data in a real scenario
      prescribed_by: '',
      prescribed_date: undefined,
      test_type: type
    });
    setIsEditing(true);
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    
    try {
      const table = activeTab === 'lab-tests' ? 'lab_tests' : 'radiology_exams';
      
      const { error } = await supabase
        .from(table)
        .delete()
        .eq('id', deleteId);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: activeTab === 'lab-tests' 
          ? "Lab test deleted successfully" 
          : "Radiology exam deleted successfully",
      });
      
      // Refresh data
      if (activeTab === 'lab-tests') {
        refetchTests();
      } else {
        refetchExams();
      }
      
      setDeleteId(null);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const exportData = (type: string) => {
    const data = type === 'lab' ? labTests : radioExams;
    const fileName = type === 'lab' ? 'lab_tests.csv' : 'radiology_exams.csv';
    
    // Create CSV content
    const headers = ['Name', 'Description', 'Price (₹)'];
    const csvContent = 
      headers.join(',') + 
      '\n' + 
      data.map(item => 
        `"${item.name}","${item.description || ''}","₹${item.price?.toFixed(2) || 0}"`
      ).join('\n');
    
    // Create a blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "Success",
      description: `${type === 'lab' ? 'Lab tests' : 'Radiology exams'} exported successfully`,
    });
  };

  const isLoading = isLoadingTests || isLoadingExams;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Laboratory & Radiology</h1>
          <p className="text-muted-foreground">
            Manage all diagnostic tests, laboratory and radiology examinations.
          </p>
        </div>
        
        <div className="flex space-x-2">
          <Button 
            variant="outline"
            onClick={() => exportData(activeTab === 'lab-tests' ? 'lab' : 'radiology')}
          >
            <Download className="mr-2 h-4 w-4" />
            Export Data
          </Button>
          
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add New Test
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[525px]">
              <DialogHeader>
                <DialogTitle>{isEditing ? 'Edit Test' : 'Add New Test'}</DialogTitle>
                <DialogDescription>
                  {isEditing 
                    ? 'Update the details of the test or examination.' 
                    : 'Fill in the details for the new test or examination.'}
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-4 py-2">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="test_type" className="text-right">
                    Type
                  </Label>
                  <Select
                    value={formData.test_type}
                    onValueChange={(value) => handleSelectChange('test_type', value)}
                    disabled={isEditing}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lab">Laboratory Test</SelectItem>
                      <SelectItem value="radiology">Radiology Exam</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Test Name
                  </Label>
                  <div className="col-span-3">
                    <Select
                      onValueChange={(value) => handleSelectChange('name', value)}
                      value={formData.name || undefined}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a test" />
                      </SelectTrigger>
                      <SelectContent>
                        {predefinedTests
                          .filter(test => test.type === formData.test_type)
                          .map((test) => (
                            <SelectItem key={test.id} value={test.name}>
                              {test.name}
                            </SelectItem>
                          ))}
                        <SelectItem value="custom">Add Custom Test</SelectItem>
                      </SelectContent>
                    </Select>
                    {formData.name === 'custom' && (
                      <Input
                        id="custom_name"
                        name="name"
                        placeholder="Enter custom test name"
                        className="mt-2"
                        value={formData.name === 'custom' ? '' : formData.name}
                        onChange={handleInputChange}
                        required
                      />
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="price" className="text-right">
                    Price (₹)
                  </Label>
                  <Input
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="0.00"
                    className="col-span-3"
                    type="number"
                    step="0.01"
                  />
                </div>
                
                <div className="grid grid-cols-4 items-start gap-4">
                  <Label htmlFor="description" className="text-right pt-2">
                    Description
                  </Label>
                  <Textarea
                    id="description"
                    name="description"
                    value={formData.description || ''}
                    onChange={handleInputChange}
                    className="col-span-3"
                    rows={3}
                  />
                </div>
                
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="patient" className="text-right">
                    Patient
                  </Label>
                  <Select
                    value={formData.patient_id || undefined}
                    onValueChange={(value) => handleSelectChange('patient_id', value)}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select patient" />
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
                
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="prescribed_by" className="text-right">
                    Prescribed By
                  </Label>
                  <Select
                    value={formData.prescribed_by || undefined}
                    onValueChange={(value) => handleSelectChange('prescribed_by', value)}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select doctor" />
                    </SelectTrigger>
                    <SelectContent>
                      {doctors.map((doctor) => (
                        <SelectItem key={doctor.id} value={doctor.name}>
                          {doctor.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="prescribed_date" className="text-right">
                    Date
                  </Label>
                  <div className="col-span-3">
                    <DatePicker
                      date={formData.prescribed_date}
                      setDate={(date) => 
                        setFormData(prev => ({ ...prev, prescribed_date: date }))
                      }
                    />
                  </div>
                </div>
                
                <DialogFooter>
                  <Button type="submit">{isEditing ? 'Update' : 'Create'}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      <Tabs defaultValue="lab-tests" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="grid w-full max-w-md grid-cols-2 mb-4">
          <TabsTrigger value="lab-tests" className="flex items-center gap-2">
            <TestTube className="h-4 w-4" />
            Laboratory Tests
          </TabsTrigger>
          <TabsTrigger value="radiology" className="flex items-center gap-2">
            <XRay className="h-4 w-4" />
            Radiology Exams
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="lab-tests" className="mt-0">
          <Card>
            <CardHeader className="pb-0">
              <CardTitle>Laboratory Tests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Test Name</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Price (₹)</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoadingTests ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-10">Loading...</TableCell>
                      </TableRow>
                    ) : labTests.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-10">No laboratory tests found. Add your first one!</TableCell>
                      </TableRow>
                    ) : (
                      labTests.map((test) => (
                        <TableRow key={test.id}>
                          <TableCell className="font-medium">{test.name}</TableCell>
                          <TableCell>{test.description || 'N/A'}</TableCell>
                          <TableCell>₹{test.price?.toFixed(2) || '0.00'}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => handleEdit(test, 'lab')}>
                                <Pencil className="h-4 w-4" />
                              </Button>
                              
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon" onClick={() => setDeleteId(test.id)}>
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will permanently delete the laboratory test "{test.name}". This action cannot be undone.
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
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="radiology" className="mt-0">
          <Card>
            <CardHeader className="pb-0">
              <CardTitle>Radiology Examinations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Exam Name</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Price (₹)</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoadingExams ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-10">Loading...</TableCell>
                      </TableRow>
                    ) : radioExams.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-10">No radiology exams found. Add your first one!</TableCell>
                      </TableRow>
                    ) : (
                      radioExams.map((exam) => (
                        <TableRow key={exam.id}>
                          <TableCell className="font-medium">{exam.name}</TableCell>
                          <TableCell>{exam.description || 'N/A'}</TableCell>
                          <TableCell>₹{exam.price?.toFixed(2) || '0.00'}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => handleEdit(exam, 'radiology')}>
                                <Pencil className="h-4 w-4" />
                              </Button>
                              
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon" onClick={() => setDeleteId(exam.id)}>
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will permanently delete the radiology exam "{exam.name}". This action cannot be undone.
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
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default LabsModule;
