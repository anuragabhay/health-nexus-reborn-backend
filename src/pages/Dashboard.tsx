
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Users, 
  CalendarDays, 
  Bed, 
  Pill, 
  Stethoscope,
  Activity
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

interface DashboardCounts {
  patients: number;
  appointments: number;
  beds: number;
  medications: number;
  lab_tests: number;
  radiology_exams: number;
}

interface HealthDataItem {
  id: string;
  user_id: string;
  blood_pressure_systolic: number | null;
  blood_pressure_diastolic: number | null;
  heart_rate: number | null;
  blood_sugar: number | null;
  created_at: string;
}

const Dashboard = () => {
  const { user } = useAuth();
  const [counts, setCounts] = useState<DashboardCounts>({
    patients: 0,
    appointments: 0,
    beds: 0,
    medications: 0,
    lab_tests: 0,
    radiology_exams: 0
  });
  const [loading, setLoading] = useState(true);
  const [healthData, setHealthData] = useState<any[]>([]);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        setLoading(true);
        
        // Fetch counts from all tables
        const [
          patientsCount,
          appointmentsCount,
          bedsCount,
          medicationsCount,
          labTestsCount,
          radiologyExamsCount
        ] = await Promise.all([
          supabase.from('patients').select('id', { count: 'exact', head: true }),
          supabase.from('appointments').select('id', { count: 'exact', head: true }),
          supabase.from('beds').select('id', { count: 'exact', head: true }),
          supabase.from('medications').select('id', { count: 'exact', head: true }),
          supabase.from('lab_tests').select('id', { count: 'exact', head: true }),
          supabase.from('radiology_exams').select('id', { count: 'exact', head: true })
        ]);

        let healthDataResult = { data: null };
        if (user) {
          healthDataResult = await supabase
            .from('health_data')
            .select('*')
            .eq('user_id', user.id);
        }
        
        setCounts({
          patients: patientsCount.count || 0,
          appointments: appointmentsCount.count || 0,
          beds: bedsCount.count || 0,
          medications: medicationsCount.count || 0,
          lab_tests: labTestsCount.count || 0,
          radiology_exams: radiologyExamsCount.count || 0
        });
        
        if (healthDataResult.data) {
          // Transform data for the chart
          const chartData = (healthDataResult.data as HealthDataItem[]).map(record => ({
            name: new Date(record.created_at).toLocaleDateString(),
            systolic: record.blood_pressure_systolic,
            diastolic: record.blood_pressure_diastolic,
            heart_rate: record.heart_rate,
            blood_sugar: record.blood_sugar
          }));
          
          setHealthData(chartData);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchCounts();
  }, [user]);

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading dashboard data...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Dashboard</h1>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{counts.patients}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scheduled Appointments</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{counts.appointments}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Beds</CardTitle>
            <Bed className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{counts.beds}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Medications</CardTitle>
            <Pill className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{counts.medications}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Lab Tests</CardTitle>
            <Stethoscope className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{counts.lab_tests}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Radiology Exams</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{counts.radiology_exams}</div>
          </CardContent>
        </Card>
      </div>
      
      <Card className="col-span-3">
        <CardHeader>
          <CardTitle>Health Metrics Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            {healthData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={healthData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="systolic" name="Systolic BP" fill="#0077B6" />
                  <Bar dataKey="diastolic" name="Diastolic BP" fill="#00B4D8" />
                  <Bar dataKey="heart_rate" name="Heart Rate" fill="#90E0EF" />
                  <Bar dataKey="blood_sugar" name="Blood Sugar" fill="#CAF0F8" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex justify-center items-center h-full text-muted-foreground">
                No health data available. Add health records to see your metrics here.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
