
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import { HealthData, DatabaseHealthData, Patient, HealthFormData } from '@/components/health-data/types';

export const useHealthData = () => {
  const { user } = useAuth();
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
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Reset the form to default values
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

  // Fetch health data and patients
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

  // Handle form submission (create/update health data)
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

  // Handle editing an existing record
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

  // Handle deleting a record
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

  // Export data as CSV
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

  return {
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
  };
};
