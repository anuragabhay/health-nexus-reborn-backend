
import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/components/ui/use-toast';
import type { Inpatient, Patient, Ward, Bed } from '@/components/health-data/types';

export const useInpatients = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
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
    status: 'admitted' as 'admitted' | 'discharged' | 'transferred',
    notes: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Filter beds by selected ward
  useEffect(() => {
    if (formData.ward_id) {
      const filtered = beds.filter(bed => bed.ward_id === formData.ward_id);
      setFilteredBeds(filtered);
    } else {
      setFilteredBeds(beds);
    }
  }, [formData.ward_id, beds]);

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

  return {
    inpatients,
    patients,
    wards,
    beds,
    filteredBeds,
    formData,
    setFormData,
    isLoading,
    isEditing,
    dialogOpen,
    setDialogOpen,
    deleteId,
    setDeleteId,
    resetForm,
    handleInputChange,
    handleSelectChange,
    handleDateChange,
    handleSubmit,
    handleEdit,
    handleDelete
  };
};
