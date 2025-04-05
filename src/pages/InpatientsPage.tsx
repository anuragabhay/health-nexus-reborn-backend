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
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Pencil, Trash2, CalendarIcon, Bed } from 'lucide-react';
import { format } from 'date-fns';

type Inpatient = {
  id: string;
  patient_id: string;
  admission_date: string;
  expected_discharge_date: string | null;
  actual_discharge_date: string | null;
  ward_id: string | null;
  bed_id: string | null;
  attending_doctor: string;
  diagnosis: string | null;
  treatment_plan: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  patient?: {
    id: string;
    first_name: string;
    last_name: string;
  };
  ward?: {
    id: string;
    name: string;
  };
  bed?: {
    id: string;
    bed_number: string;
  };
};

type Patient = {
  id: string;
  first_name: string;
  last_name: string;
};

type Ward = {
  id: string;
  name: string;
};

type Bed = {
  id: string;
  bed_number: string;
  ward_id: string | null;
  status: string;
};

const InpatientsPage = () => {
  const { user } = useAuth();
  const [inpatients, setInpatients] = useState<Inpatient[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);
  const [beds, setBeds] = useState<Bed[]>([]);
  const [filteredBeds, setFilteredBeds] = useState<Bed[]>([]);
  const [formData, setFormData] = useState({
    id: '',
    patient_id: '',
    admission_date: new Date().toISOString(),
    expected_discharge_date: '',
    actual_discharge_date: '',
    ward_id: '',
    bed_id: '',
    attending_doctor: '',
    diagnosis: '',
    treatment_plan: '',
    status: 'admitted',
    notes: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  
  // Fetch inpatients with patient, ward, and bed information
  const { isLoading, refetch } = useQuery({
    queryKey: ['inpatients'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('inpatients')
        .select(`
          *,
          patient:patient_id (
            id,
            first_name,
            last_name
          ),
          ward:ward_id (
            id,
            name
          ),
          bed:bed_id (
            id,
            bed_number
          )
        `)
        .order('admission_date', { ascending: false });
      
      if (error) throw error;
      setInpatients(data || []);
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

  // Fetch wards for dropdown
  useQuery({
    queryKey: ['wards-list'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('wards')
        .select('id, name')
        .order('name');
      
      if (error) throw error;
      setWards(data || []);
      return data;
    }
  });

  // Fetch beds for dropdown
  useQuery({
    queryKey: ['beds-list'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('beds')
        .select('id, bed_number, ward_id, status')
        .eq('status', 'available')
        .order('bed_number');
      
      if (error) throw error;
      setBeds(data || []);
      return data;
    }
  });

  // Filter beds by selected ward
  useEffect(() => {
    if (formData.ward_id) {
      const filtered = beds.filter(bed => bed.ward_id === formData.ward_id);
      setFilteredBeds(filtered);
    } else {
      setFilteredBeds(beds);
    }
  }, [formData.ward_id, beds]);

  const resetForm = () => {
    setFormData({
      id: '',
      patient_id: '',
      admission_date: new Date().toISOString(),
      expected_discharge_date: '',
      actual_discharge_date: '',
      ward_id: '',
      bed_id: '',
      attending_doctor: '',
      diagnosis: '',
      treatment_plan: '',
      status: 'admitted',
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
      const inpatientData = {
        patient_id: formData.patient_id,
        admission_date: formData.admission_date,
        expected_discharge_date: formData.expected_discharge_date || null,
        actual_discharge_date: formData.actual_discharge_date || null,
        ward_id: formData.ward_id || null,
        bed_id: formData.bed_id || null,
        attending_doctor: formData.attending_doctor,
        diagnosis: formData.diagnosis || null,
        treatment_plan: formData.treatment_plan || null,
        status: formData.status,
        notes: formData.notes || null
      };
      
      // Update bed status
      const updateBedStatus = async (bedId: string, status: string) => {
        if (!bedId) return;
        
        const { error } = await supabase
          .from('beds')
          .update({ status })
          .eq('id', bedId);
        
        if (error) throw error;
      };
      
      if (isEditing) {
        // Get the current inpatient record to check if bed assignment has changed
        const { data: currentInpatient } = await supabase
          .from('inpatients')
          .select('bed_id')
          .eq('id', formData.id)
          .single();
        
        // If bed has changed, update old and new bed statuses
        if (currentInpatient && currentInpatient.bed_id !== formData.bed_id) {
          // Free up the old bed if there was one
          if (currentInpatient.bed_id) {
            await updateBedStatus(currentInpatient.bed_id, 'available');
          }
          
          // Occupy the new bed if there is one
          if (formData.bed_id) {
            await updateBedStatus(formData.bed_id, 'occupied');
          }
        }
        
        // Update existing inpatient
        const { error } = await supabase
          .from('inpatients')
          .update(inpatientData)
          .eq('id', formData.id);
        
        if (error) throw error;
        toast({
          title: "Success",
          description: "Inpatient record updated successfully",
        });
      } else {
        // Create new inpatient
        const { error } = await supabase
          .from('inpatients')
          .insert(inpatientData);
        
        if (error) throw error;
        
        // Update bed status to occupied if a bed was assigned
        if (formData.bed_id) {
          await updateBedStatus(formData.bed_id, 'occupied');
        }
        
        toast({
          title: "Success",
          description: "Inpatient admitted successfully",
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

  const handleEdit = (inpatient: Inpatient) => {
    setFormData({
      id: inpatient.id,
      patient_id: inpatient.patient_id,
      admission_date: inpatient.admission_date,
      expected_discharge_date: inpatient.expected_discharge_date || '',
      actual_discharge_date: inpatient.actual_discharge_date || '',
      ward_id: inpatient.ward_id || '',
      bed_id: inpatient.bed_id || '',
      attending_doctor: inpatient.attending_doctor,
      diagnosis: inpatient.diagnosis || '',
      treatment_plan: inpatient.treatment_plan || '',
      status: inpatient.status,
      notes: inpatient.notes || ''
    });
    setIsEditing(true);
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    
    try {
      // Get the inpatient record to check for bed assignment
      const { data: inpatient } = await supabase
        .from('inpatients')
        .select('bed_id')
        .eq('id', deleteId)
        .single();
      
      // Free up the bed if one was assigned
      if (inpatient && inpatient.bed_id) {
        const { error: bedError } = await supabase
          .from('beds')
          .update({ status: 'available' })
          .eq('id', inpatient.bed_id);
        
        if (bedError) throw bedError;
      }
      
      // Delete the inpatient record
      const { error } = await supabase
        .from('inpatients')
        .delete()
        .eq('id', deleteId);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Inpatient record deleted successfully",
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
      case 'admitted':
        return <Badge className="bg-blue-500">Admitted</Badge>;
      case 'discharged':
        return <Badge variant="outline" className="border-green-500 text-green-500">Discharged</Badge>;
      case 'transferred':
        return <Badge variant="outline" className="border-orange-500 text-orange-500">Transferred</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // Dashboard metrics
  const totalAdmitted = inpatients.filter(ip => ip.status === 'admitted').length;
  const totalDischarged = inpatients.filter(ip => ip.status === 'discharged').length;
  const totalInpatients = inpatients.length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inpatients Department</h1>
          <p className="text-muted-foreground">
            Manage inpatient admissions and bed assignments.
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Admit Patient
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{isEditing ? 'Edit Inpatient Record' : 'Admit New Patient'}</DialogTitle>
              <DialogDescription>
                {isEditing 
                  ? 'Update the details of the inpatient record below.' 
                  : 'Fill in the details to admit a new patient.'}
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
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
              
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Admission Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.admission_date 
                          ? format(new Date(formData.admission_date), 'PPP')
                          : <span>Pick a date</span>
                        }
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.admission_date ? new Date(formData.admission_date) : undefined}
                        onSelect={(date) => handleDateChange('admission_date', date)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                
                <div className="grid gap-2">
                  <Label>Expected Discharge Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.expected_discharge_date 
                          ? format(new Date(formData.expected_discharge_date), 'PPP')
                          : <span>Pick a date</span>
                        }
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.expected_discharge_date ? new Date(formData.expected_discharge_date) : undefined}
                        onSelect={(date) => handleDateChange('expected_discharge_date', date)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="ward_id">Ward</Label>
                  <Select 
                    name="ward_id" 
                    value={formData.ward_id}
                    onValueChange={(value) => handleSelectChange('ward_id', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select ward" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">None</SelectItem>
                      {wards.map((ward) => (
                        <SelectItem key={ward.id} value={ward.id}>
                          {ward.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="bed_id">Bed</Label>
                  <Select 
                    name="bed_id" 
                    value={formData.bed_id}
                    onValueChange={(value) => handleSelectChange('bed_id', value)}
                    disabled={!formData.ward_id}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={formData.ward_id ? "Select bed" : "Select ward first"} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">None</SelectItem>
                      {filteredBeds.map((bed) => (
                        <SelectItem key={bed.id} value={bed.id}>
                          {bed.bed_number}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="attending_doctor">Attending Doctor</Label>
                <Input
                  id="attending_doctor"
                  name="attending_doctor"
                  value={formData.attending_doctor}
                  onChange={handleInputChange}
                  required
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
                <Label htmlFor="treatment_plan">Treatment Plan</Label>
                <Textarea
                  id="treatment_plan"
                  name="treatment_plan"
                  value={formData.treatment_plan}
                  onChange={handleInputChange}
                  rows={2}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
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
                      <SelectItem value="admitted">Admitted</SelectItem>
                      <SelectItem value="discharged">Discharged</SelectItem>
                      <SelectItem value="transferred">Transferred</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                {(formData.status === 'discharged' || formData.status === 'transferred') && (
                  <div className="grid gap-2">
                    <Label>Actual Discharge Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="justify-start text-left font-normal"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formData.actual_discharge_date 
                            ? format(new Date(formData.actual_discharge_date), 'PPP')
                            : <span>Pick a date</span>
                          }
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={formData.actual_discharge_date ? new Date(formData.actual_discharge_date) : undefined}
                          onSelect={(date) => handleDateChange('actual_discharge_date', date)}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                )}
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
                <Button type="submit">{isEditing ? 'Update' : 'Admit'}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Inpatients</CardTitle>
            <Bed className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalInpatients}</div>
            <p className="text-xs text-muted-foreground mt-1">
              All inpatient records
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Currently Admitted</CardTitle>
            <Bed className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAdmitted}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Patients currently in hospital
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Discharged</CardTitle>
            <Bed className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDischarged}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Patients discharged
            </p>
          </CardContent>
        </Card>
      </div>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Patient</TableHead>
              <TableHead>Ward</TableHead>
              <TableHead>Bed</TableHead>
              <TableHead>Admission Date</TableHead>
              <TableHead>Doctor</TableHead>
              <TableHead>Diagnosis</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-10">Loading...</TableCell>
              </TableRow>
            ) : inpatients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-10">No inpatients found. Admit your first patient!</TableCell>
              </TableRow>
            ) : (
              inpatients.map((inpatient) => (
                <TableRow key={inpatient.id}>
                  <TableCell className="font-medium">
                    {inpatient.patient 
                      ? `${inpatient.patient.first_name} ${inpatient.patient.last_name}`
                      : 'Unknown'
                    }
                  </TableCell>
                  <TableCell>{inpatient.ward ? inpatient.ward.name : 'Not assigned'}</TableCell>
                  <TableCell>{inpatient.bed ? inpatient.bed.bed_number : 'Not assigned'}</TableCell>
                  <TableCell>
                    {format(new Date(inpatient.admission_date), 'MMM dd, yyyy')}
                  </TableCell>
                  <TableCell>{inpatient.attending_doctor}</TableCell>
                  <TableCell>{inpatient.diagnosis || 'Not specified'}</TableCell>
                  <TableCell>{getStatusBadge(inpatient.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(inpatient)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteId(inpatient.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete this inpatient record.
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

export default InpatientsPage;
