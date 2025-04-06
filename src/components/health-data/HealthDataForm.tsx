
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DatePickerWrapper } from '@/components/ui/date-picker-wrapper';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Heart, Activity, Weight, Droplets, PenLine } from 'lucide-react';
import { DialogFooter } from '@/components/ui/dialog';
import { HealthFormData, Patient } from './types';
import { useAuth } from '@/hooks/useAuth';

interface HealthDataFormProps {
  formData: HealthFormData;
  setFormData: (data: HealthFormData) => void;
  isEditing: boolean;
  patients: Patient[];
  onSubmit: (e: React.FormEvent) => Promise<void>;
}

export const HealthDataForm = ({ formData, setFormData, isEditing, patients, onSubmit }: HealthDataFormProps) => {
  const { user } = useAuth();
  
  // Ensure user_id is always set
  useEffect(() => {
    if (user && (!formData.user_id || formData.user_id !== user.id)) {
      setFormData({
        ...formData,
        user_id: user.id
      });
    }
  }, [user, formData.user_id]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ 
      ...formData, 
      [name]: value,
      ...(calculateBmi(name, value, formData))
    });
  };

  const calculateBmi = (name: string, value: string, data: HealthFormData) => {
    if ((name === 'height' || name === 'weight') && 
        data.height && 
        data.weight && 
        parseFloat(data.height.toString()) > 0) {
      const heightInMeters = parseFloat(data.height.toString()) / 100;
      const weightInKg = parseFloat(data.weight.toString());
      const bmi = weightInKg / (heightInMeters * heightInMeters);
      return { bmi: bmi.toFixed(1) };
    }
    return {};
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData({
      ...formData,
      [name]: value
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="patient_id">Patient</Label>
          <Select
            value={formData.patient_id?.toString() || ""}
            onValueChange={(value) => handleSelectChange('patient_id', value)}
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
            setDate={(date) => setFormData({ ...formData, date })}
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
  );
};
