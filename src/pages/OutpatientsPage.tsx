
import { useState } from 'react';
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
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Pencil, Trash2, CalendarIcon, UserPlus, FileCheck } from 'lucide-react';
import { format } from 'date-fns';

type Outpatient = {
  id: string;
  patient_id: string;
  visit_date: string;
  department: string;
  doctor: string;
  chief_complaint: string | null;
  diagnosis: string | null;
  treatment: string | null;
  followup_date: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  patient?: {
    id: string;
    first_name: string;
    last_name: string;
  };
};

type Patient = {
  id: string;
  first_name: string;
  last_name: string;
};

const OutpatientsPage = () => {
  const { user } = useAuth();
  const [outpatients, setOutpatients] = useState<Outpatient[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [formData, setFormData] = useState({
    id: '',
    patient_id: '',
    visit_date: new Date().toISOString(),
    department: '',
    doctor: '',
    chief_complaint: '',
    diagnosis: '',
    treatment: '',
    followup_date: '',
    status: 'active',
    notes: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  
  // Fetch outpatients with patient information
  const { isLoading, refetch } = useQuery({
    queryKey: ['outpatients'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('outpatients')
        .select(`
          *,
          patient:patient_id (
            id,
            first_name,
            last_name
          )
        `)
        .order('visit_date', { ascending: false });
      
      if (error) throw error;
      setOutpatients(data || []);
      return data;
    }
  });

  // Fetch patients for dropdown
  useQuery({
    queryKey: ['patients-list'],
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

  const departments = [
    'Cardiology',
    'Neurology',
    'Orthopedics',
    'Pediatrics',
    'Gynecology',
    'Dermatology',
    'Ophthalmology',
    'ENT',
    'Psychiatry',
    'General Medicine',
    'Other'
  ];

  const resetForm = () => {
    setFormData({
      id: '',
      patient_id: '',
      visit_date: new Date().toISOString(),
      department: '',
      doctor: '',
      chief_complaint: '',
      diagnosis: '',
      treatment: '',
      followup_date: '',
      status: 'active',
      notes: ''
    });
    setIsEditing(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (name: string, date: Date | undefined) => {
    if (date) {
      setFormData(prev => ({ ...prev, [name]: date.toISOString() }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const outpatientData = {
        patient_id: formData.patient_id,
        visit_date: formData.visit_date,
        department: formData.department,
        doctor: formData.doctor,
        chief_complaint: formData.chief_complaint || null,
        diagnosis: formData.diagnosis || null,
        treatment: formData.treatment || null,
        followup_date: formData.followup_date || null,
        status: formData.status,
        notes: formData.notes || null
      };
      
      if (isEditing) {
        // Update existing outpatient
        const { error } = await supabase
          .from('outpatients')
          .update(outpatientData)
          .eq('id', formData.id);
        
        if (error) throw error;
        toast({
          title: "Success",
          description: "Outpatient visit record updated successfully",
        });
      } else {
        // Create new outpatient visit
        const { error } = await supabase
          .from('outpatients')
          .insert(outpatientData);
        
        if (error) throw error;
        toast({
          title: "Success",
          description: "Outpatient visit recorded successfully",
        });
      }
      
      // Refetch data and reset form
      resetForm();
      refetch();
      setDialogOpen(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleEdit = (outpatient: Outpatient) => {
    setFormData({
      id: outpatient.id,
      patient_id: outpatient.patient_id,
      visit_date: outpatient.visit_date,
      department: outpatient.department,
      doctor: outpatient.doctor,
      chief_complaint: outpatient.chief_complaint || '',
      diagnosis: outpatient.diagnosis || '',
      treatment: outpatient.treatment || '',
      followup_date: outpatient.followup_date || '',
      status: outpatient.status,
      notes: outpatient.notes || ''
    });
    setIsEditing(true);
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    
    try {
      const { error } = await supabase
        .from('outpatients')
        .delete()
        .eq('id', deleteId);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Outpatient visit record deleted successfully",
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-blue-500">Active</Badge>;
      case 'completed':
        return <Badge variant="outline" className="border-green-500 text-green-500">Completed</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="border-red-500 text-red-500">Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // Dashboard metrics
  const totalVisits = outpatients.length;
  const todayVisits = outpatients.filter(op => {
    const visitDate = new Date(op.visit_date);
    const today = new Date();
    return visitDate.toDateString() === today.toDateString();
  }).length;
  const pendingFollowups = outpatients.filter(op => op.followup_date && op.status === 'active').length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Outpatients Department</h1>
          <p className="text-muted-foreground">
            Manage outpatient visits and consultations.
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <PlusCircle className="mr-2 h-4 w-4" />
              New Outpatient Visit
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{isEditing ? 'Edit Outpatient Visit' : 'New Outpatient Visit'}</DialogTitle>
              <DialogDescription>
                {isEditing 
                  ? 'Update the details of the outpatient visit below.' 
                  : 'Fill in the details for the new outpatient visit.'}
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="patient_id">Patient</Label>
                  <Select 
                    name="patient_id" 
                    value={formData.patient_id}
                    onValueChange={(value) => handleSelectChange('patient_id', value)}
                    required
                  >
                    <SelectTrigger>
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
                
                <div className="grid gap-2">
                  <Label>Visit Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.visit_date 
                          ? format(new Date(formData.visit_date), 'PPP')
                          : <span>Pick a date</span>
                        }
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.visit_date ? new Date(formData.visit_date) : undefined}
                        onSelect={(date) => handleDateChange('visit_date', date)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="department">Department</Label>
                  <Select 
                    name="department" 
                    value={formData.department}
                    onValueChange={(value) => handleSelectChange('department', value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((dept) => (
                        <SelectItem key={dept} value={dept}>
                          {dept}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="doctor">Doctor</Label>
                  <Input
                    id="doctor"
                    name="doctor"
                    value={formData.doctor}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="chief_complaint">Chief Complaint</Label>
                <Textarea
                  id="chief_complaint"
                  name="chief_complaint"
                  value={formData.chief_complaint}
                  onChange={handleInputChange}
                  rows={2}
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="diagnosis">Diagnosis</Label>
                <Textarea
                  id="diagnosis"
                  name="diagnosis"
                  value={formData.diagnosis}
                  onChange={handleInputChange}
                  rows={2}
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="treatment">Treatment</Label>
                <Textarea
                  id="treatment"
                  name="treatment"
                  value={formData.treatment}
                  onChange={handleInputChange}
                  rows={2}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Follow-up Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.followup_date 
                          ? format(new Date(formData.followup_date), 'PPP')
                          : <span>Pick a date</span>
                        }
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.followup_date ? new Date(formData.followup_date) : undefined}
                        onSelect={(date) => handleDateChange('followup_date', date)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="status">Status</Label>
                  <Select 
                    name="status" 
                    value={formData.status}
                    onValueChange={(value) => handleSelectChange('status', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows={2}
                />
              </div>
              
              <DialogFooter>
                <Button type="submit">{isEditing ? 'Update' : 'Record Visit'}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Visits</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalVisits}</div>
            <p className="text-xs text-muted-foreground mt-1">
              All outpatient visits
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Visits</CardTitle>
            <UserPlus className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayVisits}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Visits scheduled today
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Follow-ups</CardTitle>
            <FileCheck className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingFollowups}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Scheduled follow-up visits
            </p>
          </CardContent>
        </Card>
      </div>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Patient</TableHead>
              <TableHead>Visit Date</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Doctor</TableHead>
              <TableHead>Chief Complaint</TableHead>
              <TableHead>Diagnosis</TableHead>
              <TableHead>Follow-up</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-10">Loading...</TableCell>
              </TableRow>
            ) : outpatients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-10">No outpatient visits found. Record your first visit!</TableCell>
              </TableRow>
            ) : (
              outpatients.map((outpatient) => (
                <TableRow key={outpatient.id}>
                  <TableCell className="font-medium">
                    {outpatient.patient 
                      ? `${outpatient.patient.first_name} ${outpatient.patient.last_name}`
                      : 'Unknown'
                    }
                  </TableCell>
                  <TableCell>
                    {format(new Date(outpatient.visit_date), 'MMM dd, yyyy')}
                  </TableCell>
                  <TableCell>{outpatient.department}</TableCell>
                  <TableCell>{outpatient.doctor}</TableCell>
                  <TableCell>{outpatient.chief_complaint || 'N/A'}</TableCell>
                  <TableCell>{outpatient.diagnosis || 'N/A'}</TableCell>
                  <TableCell>
                    {outpatient.followup_date 
                      ? format(new Date(outpatient.followup_date), 'MMM dd, yyyy')
                      : 'None'
                    }
                  </TableCell>
                  <TableCell>{getStatusBadge(outpatient.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(outpatient)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteId(outpatient.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete this outpatient visit record.
                              This action cannot be undone.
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
    </div>
  );
};

export default OutpatientsPage;
