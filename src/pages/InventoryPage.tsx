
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  PlusCircle, 
  Pencil, 
  Trash2, 
  CalendarIcon, 
  Package, 
  ShoppingBasket,
  AlertTriangle,
  Plus,
  Minus,
  Check,
  X
} from 'lucide-react';
import { format } from 'date-fns';

type InventoryItem = {
  id: string;
  item_name: string;
  category: string;
  quantity: number;
  unit: string;
  unit_cost: number | null;
  supplier: string | null;
  reorder_level: number | null;
  expiry_date: string | null;
  location: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

const InventoryPage = () => {
  const { user } = useAuth();
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [formData, setFormData] = useState({
    id: '',
    item_name: '',
    category: '',
    quantity: 1,
    unit: '',
    unit_cost: '',
    supplier: '',
    reorder_level: '10',
    expiry_date: '',
    location: '',
    status: 'in-stock',
    notes: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [adjustmentDialogOpen, setAdjustmentDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [adjustmentQuantity, setAdjustmentQuantity] = useState<number>(0);
  const [adjustmentType, setAdjustmentType] = useState<string>('add');
  const [adjustmentReason, setAdjustmentReason] = useState<string>('');

  // Predefined categories for inventory items
  const categories = [
    'Medication',
    'Medical Supplies',
    'Laboratory Supplies',
    'Radiology Supplies',
    'Office Supplies',
    'Equipment',
    'Cleaning Supplies',
    'Personal Protective Equipment',
    'Other'
  ];

  // Predefined units for inventory items
  const units = [
    'Box',
    'Bottle',
    'Vial',
    'Pack',
    'Unit',
    'Kit',
    'Piece',
    'Case',
    'Roll',
    'Pair',
    'Each',
    'Tablet',
    'Capsule',
    'Ampoule',
    'Gram',
    'Milliliter',
    'Liter'
  ];
  
  // Fetch inventory items
  const { isLoading, refetch } = useQuery({
    queryKey: ['inventory-items'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('inventory_items')
        .select('*')
        .order('item_name');
      
      if (error) throw error;
      setInventoryItems(data || []);
      return data;
    }
  });

  const resetForm = () => {
    setFormData({
      id: '',
      item_name: '',
      category: '',
      quantity: 1,
      unit: '',
      unit_cost: '',
      supplier: '',
      reorder_level: '10',
      expiry_date: '',
      location: '',
      status: 'in-stock',
      notes: ''
    });
    setIsEditing(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (name: string, date: Date | undefined) => {
    if (date) {
      setFormData(prev => ({ ...prev, [name]: date.toISOString() }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const inventoryData = {
        item_name: formData.item_name,
        category: formData.category,
        quantity: parseInt(formData.quantity.toString()),
        unit: formData.unit,
        unit_cost: formData.unit_cost ? parseFloat(formData.unit_cost) : null,
        supplier: formData.supplier || null,
        reorder_level: formData.reorder_level ? parseInt(formData.reorder_level) : null,
        expiry_date: formData.expiry_date || null,
        location: formData.location || null,
        status: formData.status,
        notes: formData.notes || null
      };
      
      if (isEditing) {
        // Update existing inventory item
        const { error } = await supabase
          .from('inventory_items')
          .update(inventoryData)
          .eq('id', formData.id);
        
        if (error) throw error;
        toast({
          title: "Success",
          description: "Inventory item updated successfully",
        });
      } else {
        // Create new inventory item
        const { error } = await supabase
          .from('inventory_items')
          .insert(inventoryData);
        
        if (error) throw error;
        toast({
          title: "Success",
          description: "Inventory item added successfully",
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

  const handleEdit = (item: InventoryItem) => {
    setFormData({
      id: item.id,
      item_name: item.item_name,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      unit_cost: item.unit_cost ? item.unit_cost.toString() : '',
      supplier: item.supplier || '',
      reorder_level: item.reorder_level ? item.reorder_level.toString() : '10',
      expiry_date: item.expiry_date || '',
      location: item.location || '',
      status: item.status,
      notes: item.notes || ''
    });
    setIsEditing(true);
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    
    try {
      const { error } = await supabase
        .from('inventory_items')
        .delete()
        .eq('id', deleteId);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Inventory item deleted successfully",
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

  const handleAdjustQuantity = (item: InventoryItem) => {
    setSelectedItem(item);
    setAdjustmentQuantity(1);
    setAdjustmentType('add');
    setAdjustmentReason('');
    setAdjustmentDialogOpen(true);
  };

  const submitAdjustment = async () => {
    if (!selectedItem) return;
    
    try {
      const newQuantity = adjustmentType === 'add'
        ? selectedItem.quantity + adjustmentQuantity
        : Math.max(0, selectedItem.quantity - adjustmentQuantity);
      
      // Update the quantity
      const { error } = await supabase
        .from('inventory_items')
        .update({
          quantity: newQuantity,
          notes: adjustmentReason ? `${selectedItem.notes ? selectedItem.notes + '; ' : ''}${adjustmentType === 'add' ? 'Added' : 'Removed'} ${adjustmentQuantity} ${selectedItem.unit}(s) - ${adjustmentReason} (${new Date().toLocaleDateString()})` : selectedItem.notes
        })
        .eq('id', selectedItem.id);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: `Inventory quantity ${adjustmentType === 'add' ? 'increased' : 'decreased'} successfully`,
      });
      
      refetch();
      setAdjustmentDialogOpen(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'in-stock':
        return <Badge className="bg-green-500">In Stock</Badge>;
      case 'low-stock':
        return <Badge variant="outline" className="border-orange-500 text-orange-500">Low Stock</Badge>;
      case 'out-of-stock':
        return <Badge variant="destructive">Out of Stock</Badge>;
      case 'expired':
        return <Badge variant="outline" className="border-red-500 text-red-500">Expired</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const calculateStockLevel = (item: InventoryItem) => {
    if (!item.reorder_level) return "N/A";
    
    const percentageOfReorderLevel = (item.quantity / item.reorder_level) * 100;
    
    // If item is below reorder level, return the percentage
    if (percentageOfReorderLevel < 100) {
      return (
        <div className="flex items-center gap-2">
          <Progress value={percentageOfReorderLevel} className="h-2" />
          <span className="text-xs font-medium">{Math.round(percentageOfReorderLevel)}%</span>
        </div>
      );
    }
    
    // If item is at or above reorder level, show checkmark
    return (
      <div className="flex items-center gap-2">
        <Progress value={100} className="h-2" />
        <Check className="h-4 w-4 text-green-500" />
      </div>
    );
  };

  // Dashboard metrics
  const totalItems = inventoryItems.length;
  const lowStockItems = inventoryItems.filter(item => 
    item.reorder_level && item.quantity < item.reorder_level
  ).length;
  const outOfStockItems = inventoryItems.filter(item => item.quantity === 0).length;

  // Group inventory items by category for the categories tab
  const itemsByCategory = inventoryItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, InventoryItem[]>);

  return (
    <div className="space-y-6">
      <Tabs defaultValue="inventory" className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Inventory Management</h1>
            <p className="text-muted-foreground">
              Track and manage hospital inventory items.
            </p>
          </div>
          
          <div className="flex gap-4 items-center">
            <TabsList>
              <TabsTrigger value="inventory">All Items</TabsTrigger>
              <TabsTrigger value="categories">By Category</TabsTrigger>
              <TabsTrigger value="restock">Needs Restock</TabsTrigger>
            </TabsList>
            
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Item
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>{isEditing ? 'Edit Inventory Item' : 'Add New Inventory Item'}</DialogTitle>
                  <DialogDescription>
                    {isEditing 
                      ? 'Update the details of the inventory item below.' 
                      : 'Fill in the details for the new inventory item.'}
                  </DialogDescription>
                </DialogHeader>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="item_name">Item Name</Label>
                    <Input
                      id="item_name"
                      name="item_name"
                      value={formData.item_name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="category">Category</Label>
                      <Select 
                        name="category" 
                        value={formData.category}
                        onValueChange={(value) => handleSelectChange('category', value)}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
                          <SelectItem value="in-stock">In Stock</SelectItem>
                          <SelectItem value="low-stock">Low Stock</SelectItem>
                          <SelectItem value="out-of-stock">Out of Stock</SelectItem>
                          <SelectItem value="expired">Expired</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="quantity">Quantity</Label>
                      <Input
                        id="quantity"
                        name="quantity"
                        type="number"
                        min="0"
                        value={formData.quantity}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="unit">Unit</Label>
                      <Select 
                        name="unit" 
                        value={formData.unit}
                        onValueChange={(value) => handleSelectChange('unit', value)}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select unit" />
                        </SelectTrigger>
                        <SelectContent>
                          {units.map((unit) => (
                            <SelectItem key={unit} value={unit}>
                              {unit}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="reorder_level">Reorder Level</Label>
                      <Input
                        id="reorder_level"
                        name="reorder_level"
                        type="number"
                        min="0"
                        value={formData.reorder_level}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="unit_cost">Unit Cost ($)</Label>
                      <Input
                        id="unit_cost"
                        name="unit_cost"
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.unit_cost}
                        onChange={handleInputChange}
                      />
                    </div>
                    
                    <div className="grid gap-2">
                      <Label>Expiry Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="justify-start text-left font-normal"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {formData.expiry_date 
                              ? format(new Date(formData.expiry_date), 'PPP')
                              : <span>Pick a date</span>
                            }
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={formData.expiry_date ? new Date(formData.expiry_date) : undefined}
                            onSelect={(date) => handleDateChange('expiry_date', date)}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="supplier">Supplier</Label>
                      <Input
                        id="supplier"
                        name="supplier"
                        value={formData.supplier}
                        onChange={handleInputChange}
                      />
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        placeholder="Storage location"
                      />
                    </div>
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      rows={2}
                    />
                  </div>
                  
                  <DialogFooter>
                    <Button type="submit">{isEditing ? 'Update' : 'Add'}</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
            
            {/* Quantity Adjustment Dialog */}
            <Dialog open={adjustmentDialogOpen} onOpenChange={setAdjustmentDialogOpen}>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Adjust Inventory Quantity</DialogTitle>
                  <DialogDescription>
                    {selectedItem && `Update the quantity for ${selectedItem.item_name}`}
                  </DialogDescription>
                </DialogHeader>
                
                {selectedItem && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-muted/30 p-3 rounded-md">
                      <div>
                        <p className="font-medium">{selectedItem.item_name}</p>
                        <p className="text-sm text-muted-foreground">Current Quantity: {selectedItem.quantity} {selectedItem.unit}(s)</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Category: {selectedItem.category}</p>
                        {selectedItem.reorder_level && (
                          <p className="text-xs text-muted-foreground">Reorder Level: {selectedItem.reorder_level}</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="grid gap-2">
                      <Label>Adjustment Type</Label>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant={adjustmentType === 'add' ? 'default' : 'outline'}
                          className="flex-1"
                          onClick={() => setAdjustmentType('add')}
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Add Stock
                        </Button>
                        <Button
                          type="button"
                          variant={adjustmentType === 'remove' ? 'default' : 'outline'}
                          className="flex-1"
                          onClick={() => setAdjustmentType('remove')}
                        >
                          <Minus className="mr-2 h-4 w-4" />
                          Remove Stock
                        </Button>
                      </div>
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="adjustment_quantity">Quantity to {adjustmentType === 'add' ? 'Add' : 'Remove'}</Label>
                      <Input
                        id="adjustment_quantity"
                        type="number"
                        min="1"
                        value={adjustmentQuantity}
                        onChange={(e) => setAdjustmentQuantity(parseInt(e.target.value) || 0)}
                        required
                      />
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="adjustment_reason">Reason (Optional)</Label>
                      <Textarea
                        id="adjustment_reason"
                        value={adjustmentReason}
                        onChange={(e) => setAdjustmentReason(e.target.value)}
                        rows={2}
                        placeholder={`Reason for ${adjustmentType === 'add' ? 'adding' : 'removing'} stock...`}
                      />
                    </div>
                    
                    <div className="bg-muted/30 p-3 rounded-md">
                      <div className="flex justify-between">
                        <span className="font-medium">New Quantity:</span>
                        <span className="font-bold">
                          {adjustmentType === 'add'
                            ? selectedItem.quantity + adjustmentQuantity
                            : Math.max(0, selectedItem.quantity - adjustmentQuantity)
                          } {selectedItem.unit}(s)
                        </span>
                      </div>
                    </div>
                    
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setAdjustmentDialogOpen(false)}>Cancel</Button>
                      <Button onClick={submitAdjustment}>Confirm Adjustment</Button>
                    </DialogFooter>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </div>
        
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Items</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalItems}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Unique inventory items
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
              <AlertTriangle className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{lowStockItems}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Items below reorder level
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
              <ShoppingBasket className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{outOfStockItems}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Items need immediate reordering
              </p>
            </CardContent>
          </Card>
        </div>
        
        <TabsContent value="inventory" className="space-y-6">
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-center">Quantity</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Stock Level</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-10">Loading...</TableCell>
                  </TableRow>
                ) : inventoryItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-10">No inventory items found. Add your first item!</TableCell>
                  </TableRow>
                ) : (
                  inventoryItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.item_name}</TableCell>
                      <TableCell>{item.category}</TableCell>
                      <TableCell className="text-center">{item.quantity}</TableCell>
                      <TableCell>{item.unit}</TableCell>
                      <TableCell className="w-32">{calculateStockLevel(item)}</TableCell>
                      <TableCell>{item.location || 'N/A'}</TableCell>
                      <TableCell>{getStatusBadge(item.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleAdjustQuantity(item)}
                            title="Adjust Quantity"
                          >
                            <ShoppingBasket className="h-4 w-4" />
                          </Button>
                          
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleEdit(item)}
                            title="Edit Item"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => setDeleteId(item.id)}
                                title="Delete Item"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently delete {item.item_name} from inventory.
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
        
        <TabsContent value="categories" className="space-y-6">
          {Object.keys(itemsByCategory).length === 0 ? (
            <div className="text-center py-10 border rounded-md">
              <p className="text-muted-foreground">No inventory items found.</p>
            </div>
          ) : (
            Object.entries(itemsByCategory).map(([category, items]) => (
              <Card key={category} className="mb-6">
                <CardHeader>
                  <CardTitle>{category}</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item Name</TableHead>
                        <TableHead className="text-center">Quantity</TableHead>
                        <TableHead>Unit</TableHead>
                        <TableHead>Stock Level</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.item_name}</TableCell>
                          <TableCell className="text-center">{item.quantity}</TableCell>
                          <TableCell>{item.unit}</TableCell>
                          <TableCell className="w-32">{calculateStockLevel(item)}</TableCell>
                          <TableCell>{item.location || 'N/A'}</TableCell>
                          <TableCell>{getStatusBadge(item.status)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => handleAdjustQuantity(item)}
                                title="Adjust Quantity"
                              >
                                <ShoppingBasket className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => handleEdit(item)}
                                title="Edit Item"
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
        
        <TabsContent value="restock" className="space-y-6">
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-center">Current Quantity</TableHead>
                  <TableHead className="text-center">Reorder Level</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10">Loading...</TableCell>
                  </TableRow>
                ) : (
                  inventoryItems
                    .filter(item => (item.reorder_level && item.quantity < item.reorder_level) || item.quantity === 0)
                    .map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.item_name}</TableCell>
                        <TableCell>{item.category}</TableCell>
                        <TableCell className="text-center">{item.quantity}</TableCell>
                        <TableCell className="text-center">{item.reorder_level || 'N/A'}</TableCell>
                        <TableCell>{item.unit}</TableCell>
                        <TableCell>{getStatusBadge(item.status)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleAdjustQuantity(item)}
                            >
                              <Plus className="mr-1 h-4 w-4" />
                              Restock
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                )}
                {!isLoading && inventoryItems.filter(item => (item.reorder_level && item.quantity < item.reorder_level) || item.quantity === 0).length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10">
                      <div className="flex flex-col items-center justify-center py-6">
                        <Check className="h-12 w-12 text-green-500 mb-2" />
                        <p className="text-lg font-medium">All items are well-stocked!</p>
                        <p className="text-sm text-muted-foreground">No items currently need restocking.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default InventoryPage;
