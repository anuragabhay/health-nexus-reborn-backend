
import { format } from 'date-fns';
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
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Pencil, Trash2, Ambulance, AlertTriangle, Clock } from 'lucide-react';
import { useEmergency } from '@/hooks/useEmergency';

const EmergencyPage = () => {
  const {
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
  } = useEmergency();

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'high':
        return <Badge variant="destructive">High</Badge>;
      case 'medium':
        return <Badge variant="default" className="bg-orange-500">Medium</Badge>;
      case 'low':
        return <Badge variant="outline">Low</Badge>;
      default:
        return <Badge variant="secondary">{severity}</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-500">Active</Badge>;
      case 'completed':
        return <Badge variant="outline" className="border-green-500 text-green-500">Completed</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="border-red-500 text-red-500">Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="dashboard" className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Emergency Department</h1>
            <p className="text-muted-foreground">
              Manage emergency cases and ambulance services.
            </p>
          </div>
          
          <div className="flex gap-4 items-center">
            <TabsList>
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="cases">Cases</TabsTrigger>
            </TabsList>
            
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  New Emergency Case
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>{isEditing ? 'Edit Emergency Case' : 'New Emergency Case'}</DialogTitle>
                  <DialogDescription>
                    {isEditing 
                      ? 'Update the details of the emergency case below.' 
                      : 'Fill in the details of the new emergency case.'}
                  </DialogDescription>
                </DialogHeader>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="case_number">Case Number</Label>
                      <Input
                        id="case_number"
                        name="case_number"
                        value={formData.case_number}
                        onChange={handleInputChange}
                        placeholder="EM-0001"
                      />
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="patient_id">Patient</Label>
                      <Select 
                        name="patient_id" 
                        value={formData.patient_id}
                        onValueChange={(value) => handleSelectChange('patient_id', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select patient" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">Unknown/Unidentified</SelectItem>
                          {patients.map((patient) => (
                            <SelectItem key={patient.id} value={patient.id}>
                              {patient.first_name} {patient.last_name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="emergency_type">Emergency Type</Label>
                      <Input
                        id="emergency_type"
                        name="emergency_type"
                        value={formData.emergency_type}
                        onChange={handleInputChange}
                        placeholder="e.g. Cardiac, Trauma, etc."
                        required
                      />
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="severity">Severity</Label>
                      <Select 
                        name="severity" 
                        value={formData.severity}
                        onValueChange={(value) => handleSelectChange('severity', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select severity" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows={3}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="attending_doctor">Attending Doctor</Label>
                      <Input
                        id="attending_doctor"
                        name="attending_doctor"
                        value={formData.attending_doctor}
                        onChange={handleInputChange}
                      />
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
                    <div className="flex items-center justify-between">
                      <Label htmlFor="ambulance_assigned">Ambulance Assigned</Label>
                      <Switch
                        id="ambulance_assigned"
                        checked={formData.ambulance_assigned}
                        onCheckedChange={(checked) => handleSwitchChange('ambulance_assigned', checked)}
                      />
                    </div>
                  </div>
                  
                  {formData.ambulance_assigned && (
                    <div className="grid gap-2">
                      <Label htmlFor="ambulance_number">Ambulance Number</Label>
                      <Input
                        id="ambulance_number"
                        name="ambulance_number"
                        value={formData.ambulance_number}
                        onChange={handleInputChange}
                        placeholder="AMB-001"
                      />
                    </div>
                  )}
                  
                  <DialogFooter>
                    <Button type="submit">{isEditing ? 'Update' : 'Create'}</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
        
        <TabsContent value="dashboard" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Cases</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{activeCases}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {activeCases === 1 ? 'Emergency case needs attention' : 'Emergency cases need attention'}
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ambulances Deployed</CardTitle>
                <Ambulance className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{ambulanceCases}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Currently in service
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">High Severity</CardTitle>
                <AlertTriangle className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{highSeverityCases}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Critical cases requiring immediate attention
                </p>
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Recent Emergency Cases</CardTitle>
              <CardDescription>Latest emergency cases registered in the system</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Case #</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-4">Loading...</TableCell>
                    </TableRow>
                  ) : emergencyCases.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-4">No emergency cases found.</TableCell>
                    </TableRow>
                  ) : (
                    emergencyCases.slice(0, 5).map((emergency) => (
                      <TableRow key={emergency.id}>
                        <TableCell className="font-medium">{emergency.case_number || 'N/A'}</TableCell>
                        <TableCell>
                          {emergency.patient 
                            ? `${emergency.patient.first_name} ${emergency.patient.last_name}`
                            : 'Unknown'
                          }
                        </TableCell>
                        <TableCell>{emergency.emergency_type}</TableCell>
                        <TableCell>{getSeverityBadge(emergency.severity)}</TableCell>
                        <TableCell>{getStatusBadge(emergency.status)}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(emergency.created_at), 'MMM dd, HH:mm')}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="cases" className="space-y-6">
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Case #</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Ambulance</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-10">Loading...</TableCell>
                  </TableRow>
                ) : emergencyCases.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-10">No emergency cases found. Add your first one!</TableCell>
                  </TableRow>
                ) : (
                  emergencyCases.map((emergency) => (
                    <TableRow key={emergency.id}>
                      <TableCell className="font-medium">{emergency.case_number || 'N/A'}</TableCell>
                      <TableCell>
                        {emergency.patient 
                          ? `${emergency.patient.first_name} ${emergency.patient.last_name}`
                          : 'Unknown'
                        }
                      </TableCell>
                      <TableCell>{emergency.emergency_type}</TableCell>
                      <TableCell>{getSeverityBadge(emergency.severity)}</TableCell>
                      <TableCell>
                        {emergency.ambulance_assigned 
                          ? (emergency.ambulance_number || 'Assigned')
                          : 'None'
                        }
                      </TableCell>
                      <TableCell>{emergency.attending_doctor || 'Not assigned'}</TableCell>
                      <TableCell>{getStatusBadge(emergency.status)}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(emergency.created_at), 'MMM dd, HH:mm')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(emergency)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" onClick={() => setDeleteId(emergency.id)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently delete the emergency case {emergency.case_number || ''}.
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
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EmergencyPage;
