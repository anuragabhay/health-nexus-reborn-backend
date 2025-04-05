
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/components/ui/use-toast';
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
import { PlusCircle, Pencil, Trash2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

type Ward = {
  id: string;
  name: string;
  description: string | null;
  capacity: number;
  created_at: string;
  updated_at: string;
  occupancy?: number;
};

const WardsPage = () => {
  const { user } = useAuth();
  const [wards, setWards] = useState<Ward[]>([]);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    description: '',
    capacity: 0
  });
  const [isEditing, setIsEditing] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Fetch wards
  const { isLoading, refetch } = useQuery({
    queryKey: ['wards'],
    queryFn: async () => {
      const { data: wardsData, error: wardsError } = await supabase
        .from('wards')
        .select('*')
        .order('name');
      
      if (wardsError) throw wardsError;
      
      // Get all beds to calculate occupancy
      const { data: bedsData, error: bedsError } = await supabase
        .from('beds')
        .select('*');
      
      if (bedsError) throw bedsError;
      
      // Calculate occupancy for each ward
      const wardsWithOccupancy = wardsData.map(ward => {
        const wardBeds = bedsData.filter(bed => bed.ward_id === ward.id);
        const occupiedBeds = wardBeds.filter(bed => bed.status === 'occupied').length;
        const occupancy = wardBeds.length > 0 ? Math.round((occupiedBeds / wardBeds.length) * 100) : 0;
        
        return {
          ...ward,
          occupancy
        };
      });
      
      setWards(wardsWithOccupancy);
      return wardsWithOccupancy;
    }
  });

  const resetForm = () => {
    setFormData({
      id: '',
      name: '',
      description: '',
      capacity: 0
    });
    setIsEditing(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: name === 'capacity' ? parseInt(value) || 0 : value 
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (isEditing) {
        // Update existing ward
        const { error } = await supabase
          .from('wards')
          .update({
            name: formData.name,
            description: formData.description || null,
            capacity: formData.capacity
          })
          .eq('id', formData.id);
        
        if (error) throw error;
        toast({
          title: "Success",
          description: "Ward updated successfully",
        });
      } else {
        // Create new ward
        const { error } = await supabase
          .from('wards')
          .insert({
            name: formData.name,
            description: formData.description || null,
            capacity: formData.capacity
          });
        
        if (error) throw error;
        toast({
          title: "Success",
          description: "Ward added successfully",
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

  const handleEdit = (ward: Ward) => {
    setFormData({
      id: ward.id,
      name: ward.name,
      description: ward.description || '',
      capacity: ward.capacity
    });
    setIsEditing(true);
    setDialogOpen(true);
  };

  const handleDelete = async () => {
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

  const getOccupancyColor = (occupancy: number) => {
    if (occupancy < 50) return 'bg-green-500';
    if (occupancy < 80) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Wards Management</h1>
          <p className="text-muted-foreground">
            Manage hospital wards, rooms and bed assignments.
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add New Ward
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{isEditing ? 'Edit Ward' : 'Add New Ward'}</DialogTitle>
              <DialogDescription>
                {isEditing 
                  ? 'Update the details of the ward below.' 
                  : 'Fill in the details of the new ward.'}
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Ward Name</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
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
              
              <div className="grid gap-2">
                <Label htmlFor="capacity">Bed Capacity</Label>
                <Input
                  id="capacity"
                  name="capacity"
                  type="number"
                  min="1"
                  value={formData.capacity}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <DialogFooter>
                <Button type="submit">{isEditing ? 'Update' : 'Create'}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      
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
            {isLoading ? (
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
                        value={ward.occupancy} 
                        className={getOccupancyColor(ward.occupancy || 0)} 
                      />
                      <span>{ward.occupancy}%</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(ward)}>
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
                              You can only delete wards that have no beds assigned to them.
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
    </div>
  );
};

export default WardsPage;
