
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { DashboardCard } from '@/components/DashboardCard';
import { 
  Users, 
  Calendar, 
  Activity, 
  Bed, 
  AlertTriangle,
  CreditCard
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    patients: 0,
    appointments: 0,
    beds: 0,
    emergency: 0,
    revenue: 0,
  });

  const fetchPatients = async () => {
    const { count } = await supabase
      .from('patients')
      .select('*', { count: 'exact', head: true });
    return count || 0;
  };

  const fetchAppointments = async () => {
    const { count } = await supabase
      .from('appointments')
      .select('*', { count: 'exact', head: true });
    return count || 0;
  };

  const fetchEmergencyCases = async () => {
    const { count } = await supabase
      .from('emergency_cases')
      .select('*', { count: 'exact', head: true });
    return count || 0;
  };

  const fetchBedsStatus = async () => {
    const { data } = await supabase
      .from('beds')
      .select('status');
    
    if (data) {
      return {
        total: data.length,
        occupied: data.filter(bed => bed.status === 'occupied').length
      };
    }
    
    return { total: 0, occupied: 0 };
  };

  const fetchRevenue = async () => {
    const { data } = await supabase
      .from('billings')
      .select('total_amount');
    
    if (data) {
      return data.reduce((sum, item) => sum + (item.total_amount || 0), 0);
    }
    
    return 0;
  };

  // Recent patients admission data
  const patientAdmissionData = [
    { name: 'Jan', value: 65 },
    { name: 'Feb', value: 78 },
    { name: 'Mar', value: 90 },
    { name: 'Apr', value: 81 },
    { name: 'May', value: 95 },
    { name: 'Jun', value: 110 },
    { name: 'Jul', value: 129 },
  ];

  // Department distribution data
  const departmentData = [
    { name: 'Cardiology', value: 35 },
    { name: 'Orthopedics', value: 28 },
    { name: 'Neurology', value: 22 },
    { name: 'Pediatrics', value: 18 },
    { name: 'Oncology', value: 15 },
    { name: 'Emergency', value: 12 },
  ];

  // Fetch all stats
  const { isLoading: isLoadingStats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const patients = await fetchPatients();
      const appointments = await fetchAppointments();
      const emergency = await fetchEmergencyCases();
      const bedsStatus = await fetchBedsStatus();
      const revenue = await fetchRevenue();
      
      setStats({
        patients,
        appointments,
        beds: bedsStatus.occupied,
        emergency,
        revenue,
      });
      
      return true;
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your hospital's key metrics and activities.
        </p>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <DashboardCard
          title="Total Patients"
          value={stats.patients}
          icon={<Users className="h-4 w-4" />}
          description="Active patient records"
          trend={{ value: 12, isPositive: true }}
        />
        
        <DashboardCard
          title="Appointments"
          value={stats.appointments}
          icon={<Calendar className="h-4 w-4" />}
          description="Scheduled this month"
          trend={{ value: 8, isPositive: true }}
        />
        
        <DashboardCard
          title="Bed Occupancy"
          value={`${stats.beds} beds`}
          icon={<Bed className="h-4 w-4" />}
          description="Currently occupied"
          trend={{ value: 5, isPositive: false }}
        />

        <DashboardCard
          title="Emergency Cases"
          value={stats.emergency}
          icon={<AlertTriangle className="h-4 w-4" />}
          description="Active emergency cases"
          trend={{ value: 2, isPositive: false }}
        />

        <DashboardCard
          title="Revenue"
          value={`$${stats.revenue.toLocaleString()}`}
          icon={<CreditCard className="h-4 w-4" />}
          description="Total billed amount"
          trend={{ value: 15, isPositive: true }}
        />

        <DashboardCard
          title="Health Data"
          value="View Reports"
          icon={<Activity className="h-4 w-4" />}
          description="Patient health metrics"
        />
      </div>
      
      <Tabs defaultValue="admissions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="admissions">Patient Admissions</TabsTrigger>
          <TabsTrigger value="departments">Department Load</TabsTrigger>
        </TabsList>
        
        <TabsContent value="admissions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Patient Admissions</CardTitle>
              <CardDescription>
                Monthly patient admission trends over the last 6 months
              </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <ResponsiveContainer width="100%" height={350}>
                <LineChart
                  data={patientAdmissionData}
                  margin={{
                    top: 5,
                    right: 10,
                    left: 10,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#2563eb"
                    strokeWidth={2}
                    activeDot={{ r: 8 }}
                    name="Admissions"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="departments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Department Distribution</CardTitle>
              <CardDescription>
                Current patient distribution across departments
              </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <ResponsiveContainer width="100%" height={350}>
                <BarChart
                  data={departmentData}
                  margin={{
                    top: 5,
                    right: 10,
                    left: 10,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#3b82f6" name="Patients" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Dashboard;
