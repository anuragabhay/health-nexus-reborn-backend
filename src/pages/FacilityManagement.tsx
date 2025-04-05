
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/components/ui/use-toast';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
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
import { Progress } from '@/components/ui/progress';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlusCircle, Pencil, Trash2, Building2, BedDouble, Download } from 'lucide-react';

type Ward = {
  id: string;
  name: string;
  description: string | null;
  capacity: number;
  occupancy?: number;
  created_at: string;
  updated_at: string;
};

type Bed = {
  id: string;
  ward_id: string;
  ward_name?: string;
  status: string;
  notes?: string | null;
  created_at: string;
  updated_at: string;
};

type WardFormData = {
  id?: string;
  name: string;
  description: string;
  capacity: number | string;
};

type BedFormData = {
  id?: string;
  ward_id: string;
  status: string;
  notes: string;
};

const FacilityManagement = () => {
  const { user } = useAuth();
  const [wards, setWards] = useState<Ward[]>([]);
  const [beds, setBeds] = useState<Bed[]>([]);
  const [wardFormData, setWardFormData] = useState<WardFormData>({
    id: '',
    name: '',
    description: '',
    capacity: ''
  });
  const [bedFormData, setBedFormData] = useState<BedFormData>({
    id: '',
    ward_id: '',
    status: 'available',
    notes: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [wardDialogOpen, setWardDialogOpen] = useState(false);
  const [bedDialogOpen, setBedDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("wards");

  // Fetch wards
  const { isLoading: isLoadingWards, refetch: refetchWards } = useQuery({
    queryKey: ['wards'],
    queryFn: async () => {
      const { data: wardsData, error: wardsError } = await supabase
        .from('wards')
        .select('*')
        .order('name');
      
      if (wardsError) throw wardsError;
      
      // Get bed counts for occupancy
      const { data: bedsData, error: bedsError } = await supabase
        .from('beds')
        .select('*');
      
      if (bedsError) throw bedsError;
      
      const wardsWithOccupancy = wardsData.map((ward) => {
        const wardBeds = bedsData?.filter(bed => bed.ward_id === ward.id) || [];
        const occupiedBeds = wardBeds.filter(bed => bed.status === 'occupied').length;
        const totalBeds = wardBeds.length;
        const occupancy = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;
        
        return {
          ...ward,
          occupancy
        };
      });
      
      setWards(wardsWithOccupancy || []);
      return wardsWithOccupancy;
    }
  });

  // Fetch beds
  const { isLoading: isLoadingBeds, refetch: refetchBeds } = useQuery({
    queryKey: ['beds'],
    queryFn: async () => {
      const { data: bedsData, error: bedsError } = await supabase
        .from('beds')
        .select('*');
      
      if (bedsError) throw bedsError;
      
      const { data: wardsData } = await supabase
        .from('wards')
        .select('id, name');
      
      const bedsWithWardNames = bedsData?.map(bed => {
        const ward = wardsData?.find(w => w.id === bed.ward_id);
        return {
          ...bed,
          ward_name: ward?.name || 'Unknown Ward'
        };
      });
      
      setBeds(bedsWithWardNames || []);
      return bedsWithWardNames;
    }
  });

  const resetWardForm = () => {
    setWardFormData({
      id: '',
      name: '',
      description: '',
      capacity: ''
    });
    setIsEditing(false);
  };

  const resetBedForm = () => {
    setBedFormData({
      id: '',
      ward_id: '',
      status: 'available',
      notes: ''
    });
    setIsEditing(false);
  };

  const handleWardInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setWardFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleBedInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setBedFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleWardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const dataToSubmit = {
        name: wardFormData.name,
        description: wardFormData.description || null,
        capacity: Number(wardFormData.capacity) || 0
      };
      
      if (isEditing && wardFormData.id) {
        const { error } = await supabase
          .from('wards')
          .update(dataToSubmit)
          .eq('id', wardFormData.id);
        
        if (error) throw error;
        
        toast({
          title: "Success",
          description: "Ward updated successfully",
        });
      } else {
        const { error } = await supabase
          .from('wards')
          .insert(dataToSubmit);
        
        if (error) throw error;
        
        toast({
          title: "Success",
          description: "Ward added successfully",
        });
      }
      
      resetWardForm();
      setWardDialogOpen(false);
      refetchWards();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleBedSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const dataToSubmit = {
        ward_id: bedFormData.ward_id,
        status: bedFormData.status,
        notes: bedFormData.notes || null
      };
      
      if (isEditing && bedFormData.id) {
        const { error } = await supabase
          .from('beds')
          .update(dataToSubmit)
          .eq('id', bedFormData.id);
        
        if (error) throw error;
        
        toast({
          title: "Success",
          description: "Bed updated successfully",
        });
      } else {
        const { error } = await supabase
          .from('beds')
          .insert(dataToSubmit);
        
        if (error) throw error;
        
        toast({
          title: "Success",
          description: "Bed added successfully",
        });
      }
      
      resetBedForm();
      setBedDialogOpen(false);
      refetchBeds();
      refetchWards(); // Refresh wards to update occupancy
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleEditWard = (ward: Ward) => {
    setWardFormData({
      id: ward.id,
      name: ward.name,
      description: ward.description || '',
      capacity: ward.capacity
    });
    setIsEditing(true);
    setWardDialogOpen(true);
  };

  const handleEditBed = (bed: Bed) => {
    setBedFormData({
      id: bed.id,
      ward_id: bed.ward_id,
      status: bed.status,
      notes: bed.notes || ''
    });
    setIsEditing(true);
    setBedDialogOpen(true);
  };

  const handleDeleteWard = async () => {
    if (!deleteId) return;
    
    try {
      // Check if there are beds in this ward
      const { data: beds, error: bedsError } = await supabase
        .from('beds')
        .select('id')
        .eq('ward_id', deleteId);
      
      if (bedsError) throw bedsError;
      
      if (beds && beds.length > 0) {
        throw new Error('Cannot delete ward with existing beds. Remove all beds first.');
      }
      
      const { error } = await supabase
        .from('wards')
        .delete()
        .eq('id', deleteId);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Ward deleted successfully",
      });
      
      refetchWards();
      setDeleteId(null);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDeleteBed = async () => {
    if (!deleteId) return;
    
    try {
      const { error } = await supabase
        .from('beds')
        .delete()
        .eq('id', deleteId);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Bed deleted successfully",
      });
      
      refetchBeds();
      refetchWards(); // Refresh wards to update occupancy
      setDeleteId(null);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const exportData = (type: string) => {
    const data = type === 'ward' ? wards : beds;
    const fileName = type === 'ward' ? 'wards.csv' : 'beds.csv';
    
    // Create CSV content
    let headers = type === 'ward' 
      ? ['Ward Name', 'Description', 'Capacity', 'Occupancy (%)'] 
      : ['Ward', 'Status', 'Notes'];
      
    let csvContent = headers.join(',') + '\n';
    
    if (type === 'ward') {
      csvContent += wards.map(ward => 
        `"${ward.name}","${ward.description || ''}","${ward.capacity}","${ward.occupancy || 0}%"`
      ).join('\n');
    } else {
      csvContent += beds.map(bed => 
        `"${bed.ward_name || ''}","${bed.status}","${bed.notes || ''}"`
      ).join('\n');
    }
    
    // Create a blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "Export Successful",
      description: `${type === 'ward' ? 'Wards' : 'Beds'} data exported to CSV`,
    });
  };

  const getOccupancyColor = (occupancy: number = 0) => {
    if (occupancy < 50) return "bg-green-500";
    if (occupancy < 80) return "bg-amber-500";
    return "bg-red-500";
  };

  const isLoading = isLoadingWards || isLoadingBeds;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Facility Management</h1>
          <p className="text-muted-foreground">
            Manage hospital wards and bed assignments.
          </p>
        </div>
        
        <div className="flex space-x-2">
          <Button 
            variant="outline"
            onClick={() => exportData(activeTab === 'wards' ? 'ward' : 'bed')}
          >
            <Download className="mr-2 h-4 w-4" />
            Export Data
          </Button>
          
          {activeTab === 'wards' ? (
            <Dialog open={wardDialogOpen} onOpenChange={setWardDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetWardForm}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add New Ward
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{isEditing ? 'Edit Ward' : 'Add New Ward'}</DialogTitle>
                  <DialogDescription>
                    {isEditing 
                      ? 'Update the details of the ward.' 
                      : 'Fill in the details for the new ward.'}
                  </DialogDescription>
                </DialogHeader>
                
                <form onSubmit={handleWardSubmit} className="space-y-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Ward Name
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      value={wardFormData.name}
                      onChange={handleWardInputChange}
                      className="col-span-3"
                      required
                    />
                  </div>
                  
                  <div className="grid grid-cols-4 items-start gap-4">
                    <Label htmlFor="description" className="text-right pt-2">
                      Description
                    </Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={wardFormData.description}
                      onChange={handleWardInputChange}
                      className="col-span-3"
                      rows={3}
                    />
                  </div>
                  
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="capacity" className="text-right">
                      Capacity
                    </Label>
                    <Input
                      id="capacity"
                      name="capacity"
                      type="number"
                      min="1"
                      value={wardFormData.capacity}
                      onChange={handleWardInputChange}
                      className="col-span-3"
                      required
                    />
                  </div>
                  
                  <DialogFooter>
                    <Button type="submit">{isEditing ? 'Update' : 'Create'}</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          ) : (
            <Dialog open={bedDialogOpen} onOpenChange={setBedDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetBedForm}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add New Bed
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{isEditing ? 'Edit Bed' : 'Add New Bed'}</DialogTitle>
                  <DialogDescription>
                    {isEditing 
                      ? 'Update the details of the bed.' 
                      : 'Fill in the details for the new bed.'}
                  </DialogDescription>
                </DialogHeader>
                
                <form onSubmit={handleBedSubmit} className="space-y-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="ward_id" className="text-right">
                      Ward
                    </Label>
                    <Select
                      value={bedFormData.ward_id}
                      onValueChange={(value) => setBedFormData(prev => ({ ...prev, ward_id: value }))}
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select ward" />
                      </SelectTrigger>
                      <SelectContent>
                        {wards.map((ward) => (
                          <SelectItem key={ward.id} value={ward.id}>
                            {ward.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="status" className="text-right">
                      Status
                    </Label>
                    <Select
                      value={bedFormData.status}
                      onValueChange={(value) => setBedFormData(prev => ({ ...prev, status: value }))}
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="available">Available</SelectItem>
                        <SelectItem value="occupied">Occupied</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                        <SelectItem value="reserved">Reserved</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="grid grid-cols-4 items-start gap-4">
                    <Label htmlFor="notes" className="text-right pt-2">
                      Notes
                    </Label>
                    <Textarea
                      id="notes"
                      name="notes"
                      value={bedFormData.notes}
                      onChange={handleBedInputChange}
                      className="col-span-3"
                      rows={3}
                    />
                  </div>
                  
                  <DialogFooter>
                    <Button type="submit">{isEditing ? 'Update' : 'Create'}</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>
      
      <Tabs defaultValue="wards" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="grid w-full max-w-md grid-cols-2 mb-4">
          <TabsTrigger value="wards" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Wards
          </TabsTrigger>
          <TabsTrigger value="beds" className="flex items-center gap-2">
            <BedDouble className="h-4 w-4" />
            Beds
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="wards" className="mt-0">
          <Card>
            <CardHeader className="pb-0">
              <CardTitle>Wards Management</CardTitle>
              <CardDescription>Manage hospital wards and their capacity.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ward Name</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Capacity</TableHead>
                      <TableHead>Occupancy</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoadingWards ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-10">Loading...</TableCell>
                      </TableRow>
                    ) : wards.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-10">No wards found. Add your first one!</TableCell>
                      </TableRow>
                    ) : (
                      wards.map((ward) => (
                        <TableRow key={ward.id}>
                          <TableCell className="font-medium">{ward.name}</TableCell>
                          <TableCell>{ward.description || 'N/A'}</TableCell>
                          <TableCell>{ward.capacity} beds</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Progress
                                value={ward.occupancy || 0}
                                className={`h-2 w-[60px] ${getOccupancyColor(ward.occupancy)}`}
                              />
                              <span>{ward.occupancy || 0}%</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => handleEditWard(ward)}>
                                <Pencil className="h-4 w-4" />
                              </Button>
                              
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon" onClick={() => setDeleteId(ward.id)}>
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will permanently delete the ward "{ward.name}". This action cannot be undone.
                                      You can only delete wards that have no beds assigned.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel onClick={() => setDeleteId(null)}>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDeleteWard}>Delete</AlertDialogAction>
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
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="beds" className="mt-0">
          <Card>
            <CardHeader className="pb-0">
              <CardTitle>Beds Management</CardTitle>
              <CardDescription>Manage all beds and their assignment status.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ward</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Notes</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoadingBeds ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-10">Loading...</TableCell>
                      </TableRow>
                    ) : beds.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-10">No beds found. Add your first one!</TableCell>
                      </TableRow>
                    ) : (
                      beds.map((bed) => (
                        <TableRow key={bed.id}>
                          <TableCell className="font-medium">{bed.ward_name}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              bed.status === 'available' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
                              bed.status === 'occupied' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' :
                              bed.status === 'maintenance' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300' :
                              'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                            }`}>
                              {bed.status.charAt(0).toUpperCase() + bed.status.slice(1)}
                            </span>
                          </TableCell>
                          <TableCell>{bed.notes || 'N/A'}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => handleEditBed(bed)}>
                                <Pencil className="h-4 w-4" />
                              </Button>
                              
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon" onClick={() => setDeleteId(bed.id)}>
                                    <Trash BedDoubletwo className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will permanently delete this bed record. This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel onClick={() => setDeleteId(null)}>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDeleteBed}>Delete</AlertDialogAction>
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
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default FacilityManagement;
