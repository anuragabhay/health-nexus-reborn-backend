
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

// Inpatient types
export type Ward = {
  id: string;
  name: string;
  description?: string;
  capacity: number;
};

export type Bed = {
  id: string;
  bed_number: string;
  ward_id: string | null;
  status: 'available' | 'occupied' | 'maintenance';
  notes?: string | null;
};

export type Inpatient = {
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
  status: 'admitted' | 'discharged' | 'transferred';
  notes: string | null;
  created_at: string;
  updated_at: string;
  patient?: Patient;
  ward?: Ward;
  bed?: Bed;
};

// Emergency types
export type EmergencyCase = {
  id: string;
  case_number: string | null;
  patient_id: string | null;
  emergency_type: string;
  severity: 'low' | 'medium' | 'high';
  description: string | null;
  status: 'active' | 'completed' | 'cancelled';
  ambulance_assigned: boolean | null;
  ambulance_number: string | null;
  arrival_time: string | null;
  attending_doctor: string | null;
  created_at: string;
  updated_at: string;
  patient?: Patient;
};

// Billing types
export type BillingItem = {
  id: string;
  billing_id: string;
  item_type: string;
  item_description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  discount?: number;
  created_at: string;
  updated_at: string;
};

export type Billing = {
  id: string;
  patient_id: string;
  invoice_number: string;
  issue_date: string;
  due_date: string | null;
  total_amount: number;
  paid_amount: number | null;
  payment_date: string | null;
  payment_method: string | null;
  payment_status: 'pending' | 'partial' | 'paid' | 'overdue' | 'cancelled';
  notes: string | null;
  created_at: string;
  updated_at: string;
  patient?: Patient;
  items?: BillingItem[];
};
