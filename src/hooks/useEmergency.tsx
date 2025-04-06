
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/components/ui/use-toast';
import type { EmergencyCase, Patient } from '@/components/health-data/types';

export const useEmergency = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [emergencyCases, setEmergencyCases] = useState<EmergencyCase[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [formData, setFormData] = useState({
    id: '',
    case_number: `EM-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
    patient_id: '',
    emergency_type: '',
    severity: 'medium' as 'low' | 'medium' | 'high',
    description: '',
    ambulance_assigned: false,
    ambulance_number: '',
    attending_doctor: '',
    status: 'active' as 'active' | 'completed' | 'cancelled'
  });
  const [isEditing, setIsEditing] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Fetch emergency cases with patient information
  const { isLoading, refetch } = useQuery({
    queryKey: ['emergency-cases'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('emergency_cases')
        .select(`
          *,
          patient:patient_id (
            id,
            first_name,
            last_name
          )
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setEmergencyCases(data || []);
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

  const resetForm = () => {
    setFormData({
      id: '',
      case_number: `EM-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      patient_id: '',
      emergency_type: '',
      severity: 'medium',
      description: '',
      ambulance_assigned: false,
      ambulance_number: '',
      attending_doctor: '',
      status: 'active'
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

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const emergencyData = {
        case_number: formData.case_number,
        patient_id: formData.patient_id || null,
        emergency_type: formData.emergency_type,
        severity: formData.severity,
        description: formData.description || null,
        ambulance_assigned: formData.ambulance_assigned,
        ambulance_number: formData.ambulance_number || null,
        attending_doctor: formData.attending_doctor || null,
        status: formData.status
      };
      
      if (isEditing) {
        // Update existing emergency case
        const { error } = await supabase
          .from('emergency_cases')
          .update(emergencyData)
          .eq('id', formData.id);
        
        if (error) throw error;
        toast({
          title: "Success",
          description: "Emergency case updated successfully",
        });
      } else {
        // Create new emergency case
        const { error } = await supabase
          .from('emergency_cases')
          .insert(emergencyData);
        
        if (error) throw error;
        toast({
          title: "Success",
          description: "Emergency case added successfully",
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

  const handleEdit = (emergencyCase: EmergencyCase) => {
    setFormData({
      id: emergencyCase.id,
      case_number: emergencyCase.case_number || '',
      patient_id: emergencyCase.patient_id || '',
      emergency_type: emergencyCase.emergency_type,
      severity: emergencyCase.severity,
      description: emergencyCase.description || '',
      ambulance_assigned: emergencyCase.ambulance_assigned || false,
      ambulance_number: emergencyCase.ambulance_number || '',
      attending_doctor: emergencyCase.attending_doctor || '',
      status: emergencyCase.status
    });
    setIsEditing(true);
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    
    try {
      const { error } = await supabase
        .from('emergency_cases')
        .delete()
        .eq('id', deleteId);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Emergency case deleted successfully",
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

  // Dashboard metrics calculation
  const activeCases = emergencyCases.filter(ec => ec.status === 'active').length;
  const ambulanceCases = emergencyCases.filter(ec => ec.ambulance_assigned).length;
  const highSeverityCases = emergencyCases.filter(ec => ec.severity === 'high').length;

  return {
    emergencyCases,
    patients,
    formData,
    setFormData,
    isLoading,
    isEditing,
    dialogOpen,
    setDialogOpen,
    deleteId, 
    setDeleteId,
    activeCases,
    ambulanceCases,
    highSeverityCases,
    resetForm,
    handleInputChange,
    handleSelectChange,
    handleSwitchChange,
    handleSubmit,
    handleEdit,
    handleDelete
  };
};
