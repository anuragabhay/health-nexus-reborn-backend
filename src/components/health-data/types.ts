
export type Patient = {
  id: string;
  first_name: string;
  last_name: string;
};

export type DatabaseHealthData = {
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

export type HealthData = {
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

export type HealthFormData = {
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

// Add realtime subscription type
export type HealthDataSubscription = {
  id: string;
  user_id: string;
  patient_id: string | null;
  event_type: 'INSERT' | 'UPDATE' | 'DELETE';
  data: HealthData;
};

// Define the RPC functions correctly
export type EnableRealtimeArgs = {
  table_name: string;
};

export type EnableRealtimeReturns = {
  success: boolean;
  error: any;
} | null;

// Extended Database interface to include the RPC functions
export interface ExtendedRPCFunctions {
  enable_realtime_for_table: (args: EnableRealtimeArgs) => Promise<EnableRealtimeReturns>;
}
