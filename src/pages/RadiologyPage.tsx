
import { useState, useEffect } from 'react';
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

type RadiologyExam = {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
  created_at: string;
  updated_at: string;
};

const RadiologyPage = () => {
  const { user } = useAuth();
  const [radiologyExams, setRadiologyExams] = useState<RadiologyExam[]>([]);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    description: '',
    price: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Fetch radiology exams
  const { isLoading, refetch } = useQuery({
    queryKey: ['radiology-exams'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('radiology_exams')
        .select('*')
        .order('name');
      
      if (error) throw error;
      setRadiologyExams(data || []);
      return data;
    }
  });

  const resetForm = () => {
    setFormData({
      id: '',
      name: '',
      description: '',
      price: ''
    });
    setIsEditing(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (isEditing) {
        // Update existing exam
        const { error } = await supabase
          .from('radiology_exams')
          .update({
            name: formData.name,
            description: formData.description || null,
            price: formData.price ? parseFloat(formData.price) : null
          })
          .eq('id', formData.id);
        
        if (error) throw error;
        toast({
          title: "Success",
          description: "Radiology exam updated successfully",
        });
      } else {
        // Create new exam
        const { error } = await supabase
          .from('radiology_exams')
          .insert({
            name: formData.name,
            description: formData.description || null,
            price: formData.price ? parseFloat(formData.price) : null
          });
        
        if (error) throw error;
        toast({
          title: "Success",
          description: "Radiology exam added successfully",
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

  const handleEdit = (exam: RadiologyExam) => {
    setFormData({
      id: exam.id,
      name: exam.name,
      description: exam.description || '',
      price: exam.price ? exam.price.toString() : ''
    });
    setIsEditing(true);
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    
    try {
      const { error } = await supabase
        .from('radiology_exams')
        .delete()
        .eq('id', deleteId);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Radiology exam deleted successfully",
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

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Radiology</h1>
          <p className="text-muted-foreground">
            Manage radiology exams and services.
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add New Exam
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{isEditing ? 'Edit Radiology Exam' : 'Add New Radiology Exam'}</DialogTitle>
              <DialogDescription>
                {isEditing 
                  ? 'Update the details of the radiology exam below.' 
                  : 'Fill in the details of the new radiology exam.'}
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Exam Name</Label>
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
                <Label htmlFor="price">Price</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="0.00"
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
              <TableHead>Exam Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Price</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-10">Loading...</TableCell>
              </TableRow>
            ) : radiologyExams.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-10">No radiology exams found. Add your first one!</TableCell>
              </TableRow>
            ) : (
              radiologyExams.map((exam) => (
                <TableRow key={exam.id}>
                  <TableCell className="font-medium">{exam.name}</TableCell>
                  <TableCell>{exam.description || 'N/A'}</TableCell>
                  <TableCell>{exam.price ? `$${exam.price.toFixed(2)}` : 'Not set'}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(exam)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteId(exam.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete the radiology exam "{exam.name}". This action cannot be undone.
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

export default RadiologyPage;
