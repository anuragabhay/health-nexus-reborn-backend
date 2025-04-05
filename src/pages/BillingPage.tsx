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
import { 
  PlusCircle, 
  Pencil, 
  Trash2, 
  CalendarIcon, 
  CreditCard, 
  Receipt, 
  Download, 
  DollarSign,
  ShoppingCart,
  Plus,
  Minus
} from 'lucide-react';
import { format } from 'date-fns';

type Billing = {
  id: string;
  patient_id: string;
  invoice_number: string;
  issue_date: string;
  due_date: string | null;
  total_amount: number;
  paid_amount: number | null;
  payment_status: string;
  payment_method: string | null;
  payment_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  patient?: {
    id: string;
    first_name: string;
    last_name: string;
  };
  billing_items?: BillingItem[];
};

type BillingItem = {
  id: string;
  billing_id: string;
  item_description: string;
  quantity: number;
  unit_price: number;
  discount: number | null;
  total_price: number;
  item_type: string;
  item_id: string | null;
  created_at: string;
  updated_at: string;
};

type Patient = {
  id: string;
  first_name: string;
  last_name: string;
};

type BillingItemFormData = {
  id: string;
  item_description: string;
  quantity: number;
  unit_price: number;
  discount: number;
  item_type: string;
  total_price?: number;
};

const BillingPage = () => {
  const { user } = useAuth();
  const [billings, setBillings] = useState<Billing[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [formData, setFormData] = useState({
    id: '',
    patient_id: '',
    invoice_number: `INV-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
    issue_date: new Date().toISOString(),
    due_date: '',
    payment_status: 'pending',
    payment_method: '',
    payment_date: '',
    notes: ''
  });
  const [billingItems, setBillingItems] = useState<BillingItemFormData[]>([
    {
      id: '',
      item_description: '',
      quantity: 1,
      unit_price: 0,
      discount: 0,
      item_type: 'service'
    }
  ]);
  const [isEditing, setIsEditing] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedBillingId, setSelectedBillingId] = useState<string | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedBilling, setSelectedBilling] = useState<Billing | null>(null);
  
  // Fetch billings with patient information
  const { isLoading, refetch } = useQuery({
    queryKey: ['billings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('billings')
        .select(`
          *,
          patient:patient_id (
            id,
            first_name,
            last_name
          )
        `)
        .order('issue_date', { ascending: false });
      
      if (error) throw error;
      setBillings(data || []);
      return data;
    }
  });

  // Fetch patients for dropdown
  useQuery({
    queryKey: ['patients-list'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('patients')
        .select('id, first_name, last_name')
        .order('last_name');
      
      if (error) throw error;
      setPatients(data || []);
      return data;
    }
  });

  // Fetch billing items for a specific billing
  const fetchBillingItems = async (billingId: string) => {
    const { data, error } = await supabase
      .from('billing_items')
      .select('*')
      .eq('billing_id', billingId)
      .order('created_at');
    
    if (error) throw error;
    return data || [];
  };

  const resetForm = () => {
    setFormData({
      id: '',
      patient_id: '',
      invoice_number: `INV-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      issue_date: new Date().toISOString(),
      due_date: '',
      payment_status: 'pending',
      payment_method: '',
      payment_date: '',
      notes: ''
    });
    setBillingItems([
      {
        id: '',
        item_description: '',
        quantity: 1,
        unit_price: 0,
        discount: 0,
        item_type: 'service'
      }
    ]);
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

  const handleBillingItemChange = (index: number, field: string, value: any) => {
    const updatedItems = [...billingItems];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    
    // Auto-calculate total price
    if (field === 'quantity' || field === 'unit_price' || field === 'discount') {
      const quantity = field === 'quantity' ? value : updatedItems[index].quantity;
      const unitPrice = field === 'unit_price' ? value : updatedItems[index].unit_price;
      const discount = field === 'discount' ? value : updatedItems[index].discount;
      
      updatedItems[index].total_price = (quantity * unitPrice) - discount;
    }
    
    setBillingItems(updatedItems);
  };

  const addBillingItem = () => {
    setBillingItems([
      ...billingItems,
      {
        id: '',
        item_description: '',
        quantity: 1,
        unit_price: 0,
        discount: 0,
        item_type: 'service'
      }
    ]);
  };

  const removeBillingItem = (index: number) => {
    if (billingItems.length === 1) {
      toast({
        title: "Error",
        description: "At least one billing item is required",
        variant: "destructive",
      });
      return;
    }
    
    const updatedItems = [...billingItems];
    updatedItems.splice(index, 1);
    setBillingItems(updatedItems);
  };

  const calculateTotalAmount = () => {
    return billingItems.reduce((total, item) => {
      const itemTotal = (item.quantity * item.unit_price) - item.discount;
      return total + itemTotal;
    }, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const totalAmount = calculateTotalAmount();
      
      const billingData = {
        patient_id: formData.patient_id,
        invoice_number: formData.invoice_number,
        issue_date: formData.issue_date,
        due_date: formData.due_date || null,
        total_amount: totalAmount,
        paid_amount: 0,
        payment_status: formData.payment_status,
        payment_method: formData.payment_method || null,
        payment_date: formData.payment_date || null,
        notes: formData.notes || null
      };
      
      let billingId = '';
      
      if (isEditing) {
        // Update existing billing
        const { error } = await supabase
          .from('billings')
          .update(billingData)
          .eq('id', formData.id);
        
        if (error) throw error;
        billingId = formData.id;
        
        // Delete existing billing items to replace with new ones
        const { error: deleteError } = await supabase
          .from('billing_items')
          .delete()
          .eq('billing_id', billingId);
        
        if (deleteError) throw deleteError;
        
        toast({
          title: "Success",
          description: "Invoice updated successfully",
        });
      } else {
        // Create new billing
        const { data, error } = await supabase
          .from('billings')
          .insert(billingData)
          .select();
        
        if (error) throw error;
        if (data && data[0]) {
          billingId = data[0].id;
        }
        
        toast({
          title: "Success",
          description: "Invoice created successfully",
        });
      }
      
      // Insert billing items
      const billingItemsData = billingItems.map(item => ({
        billing_id: billingId,
        item_description: item.item_description,
        quantity: item.quantity,
        unit_price: item.unit_price,
        discount: item.discount || 0,
        total_price: (item.quantity * item.unit_price) - (item.discount || 0),
        item_type: item.item_type
      }));
      
      const { error: itemsError } = await supabase
        .from('billing_items')
        .insert(billingItemsData);
      
      if (itemsError) throw itemsError;
      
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

  const handleEdit = async (billing: Billing) => {
    try {
      const billingItems = await fetchBillingItems(billing.id);
      
      setFormData({
        id: billing.id,
        patient_id: billing.patient_id,
        invoice_number: billing.invoice_number,
        issue_date: billing.issue_date,
        due_date: billing.due_date || '',
        payment_status: billing.payment_status,
        payment_method: billing.payment_method || '',
        payment_date: billing.payment_date || '',
        notes: billing.notes || ''
      });
      
      setBillingItems(
        billingItems.map(item => ({
          id: item.id,
          item_description: item.item_description,
          quantity: item.quantity,
          unit_price: item.unit_price,
          discount: item.discount || 0,
          item_type: item.item_type
        }))
      );
      
      setIsEditing(true);
      setDialogOpen(true);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    
    try {
      // Delete billing items first (cascade is not enabled)
      const { error: itemsError } = await supabase
        .from('billing_items')
        .delete()
        .eq('billing_id', deleteId);
      
      if (itemsError) throw itemsError;
      
      // Delete the billing record
      const { error } = await supabase
        .from('billings')
        .delete()
        .eq('id', deleteId);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Invoice deleted successfully",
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

  const handleViewBilling = async (billing: Billing) => {
    try {
      const billingItems = await fetchBillingItems(billing.id);
      
      setSelectedBilling({
        ...billing,
        billing_items: billingItems
      });
      
      setViewDialogOpen(true);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleRecordPayment = async (billingId: string, paidAmount: number, paymentMethod: string) => {
    try {
      const { error } = await supabase
        .from('billings')
        .update({
          paid_amount: paidAmount,
          payment_status: 'paid',
          payment_method: paymentMethod,
          payment_date: new Date().toISOString()
        })
        .eq('id', billingId);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Payment recorded successfully",
      });
      
      refetch();
      setSelectedBillingId(null);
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
      case 'pending':
        return <Badge variant="outline" className="border-orange-500 text-orange-500">Pending</Badge>;
      case 'paid':
        return <Badge className="bg-green-500">Paid</Badge>;
      case 'overdue':
        return <Badge variant="destructive">Overdue</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="border-red-500 text-red-500">Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // Dashboard metrics
  const totalBillings = billings.length;
  const pendingAmount = billings
    .filter(b => b.payment_status === 'pending')
    .reduce((sum, b) => sum + b.total_amount, 0);
  const paidAmount = billings
    .filter(b => b.payment_status === 'paid')
    .reduce((sum, b) => sum + (b.paid_amount || 0), 0);

  return (
    <div className="space-y-6">
      <Tabs defaultValue="invoices" className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Billing & Invoices</h1>
            <p className="text-muted-foreground">
              Manage patient billing and payments.
            </p>
          </div>
          
          <div className="flex gap-4 items-center">
            <TabsList>
              <TabsTrigger value="invoices">Invoices</TabsTrigger>
              <TabsTrigger value="payments">Payments</TabsTrigger>
            </TabsList>
            
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  New Invoice
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{isEditing ? 'Edit Invoice' : 'Create New Invoice'}</DialogTitle>
                  <DialogDescription>
                    {isEditing 
                      ? 'Update the details of the invoice below.' 
                      : 'Fill in the details for the new invoice.'}
                  </DialogDescription>
                </DialogHeader>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="patient_id">Patient</Label>
                      <Select 
                        name="patient_id" 
                        value={formData.patient_id}
                        onValueChange={(value) => handleSelectChange('patient_id', value)}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select patient" />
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
                    
                    <div className="grid gap-2">
                      <Label htmlFor="invoice_number">Invoice Number</Label>
                      <Input
                        id="invoice_number"
                        name="invoice_number"
                        value={formData.invoice_number}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>Issue Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="justify-start text-left font-normal"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {formData.issue_date 
                              ? format(new Date(formData.issue_date), 'PPP')
                              : <span>Pick a date</span>
                            }
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={formData.issue_date ? new Date(formData.issue_date) : undefined}
                            onSelect={(date) => handleDateChange('issue_date', date)}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    
                    <div className="grid gap-2">
                      <Label>Due Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="justify-start text-left font-normal"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {formData.due_date 
                              ? format(new Date(formData.due_date), 'PPP')
                              : <span>Pick a date</span>
                            }
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={formData.due_date ? new Date(formData.due_date) : undefined}
                            onSelect={(date) => handleDateChange('due_date', date)}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                  
                  <div className="grid gap-2">
                    <div className="flex justify-between items-center mb-2">
                      <Label>Items</Label>
                      <Button type="button" variant="outline" size="sm" onClick={addBillingItem}>
                        <Plus className="h-4 w-4 mr-1" /> Add Item
                      </Button>
                    </div>
                    
                    <div className="border rounded-md p-4 space-y-4">
                      {billingItems.map((item, index) => (
                        <div key={index} className="grid grid-cols-12 gap-2 items-center">
                          <div className="col-span-4">
                            <Label htmlFor={`item_description_${index}`} className="sr-only">Description</Label>
                            <Input
                              id={`item_description_${index}`}
                              placeholder="Item description"
                              value={item.item_description}
                              onChange={(e) => handleBillingItemChange(index, 'item_description', e.target.value)}
                              required
                            />
                          </div>
                          
                          <div className="col-span-2">
                            <Label htmlFor={`item_type_${index}`} className="sr-only">Type</Label>
                            <Select 
                              value={item.item_type}
                              onValueChange={(value) => handleBillingItemChange(index, 'item_type', value)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="service">Service</SelectItem>
                                <SelectItem value="medication">Medication</SelectItem>
                                <SelectItem value="lab">Lab Test</SelectItem>
                                <SelectItem value="radiology">Radiology</SelectItem>
                                <SelectItem value="consultation">Consultation</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <div className="col-span-1">
                            <Label htmlFor={`quantity_${index}`} className="sr-only">Qty</Label>
                            <Input
                              id={`quantity_${index}`}
                              type="number"
                              min="1"
                              placeholder="Qty"
                              value={item.quantity}
                              onChange={(e) => handleBillingItemChange(index, 'quantity', parseInt(e.target.value))}
                              required
                            />
                          </div>
                          
                          <div className="col-span-2">
                            <Label htmlFor={`unit_price_${index}`} className="sr-only">Unit Price</Label>
                            <Input
                              id={`unit_price_${index}`}
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder="Unit price"
                              value={item.unit_price}
                              onChange={(e) => handleBillingItemChange(index, 'unit_price', parseFloat(e.target.value))}
                              required
                            />
                          </div>
                          
                          <div className="col-span-2">
                            <Label htmlFor={`discount_${index}`} className="sr-only">Discount</Label>
                            <Input
                              id={`discount_${index}`}
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder="Discount"
                              value={item.discount}
                              onChange={(e) => handleBillingItemChange(index, 'discount', parseFloat(e.target.value))}
                            />
                          </div>
                          
                          <div className="col-span-1">
                            <Button 
                              type="button" 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => removeBillingItem(index)}
                              disabled={billingItems.length === 1}
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                      
                      <div className="flex justify-end pr-12 pt-4 border-t">
                        <div className="text-right">
                          <p className="text-sm font-medium">Total Amount: <span className="font-bold">${calculateTotalAmount().toFixed(2)}</span></p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="payment_status">Payment Status</Label>
                    <Select 
                      name="payment_status" 
                      value={formData.payment_status}
                      onValueChange={(value) => handleSelectChange('payment_status', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="paid">Paid</SelectItem>
                        <SelectItem value="overdue">Overdue</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {formData.payment_status === 'paid' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="payment_method">Payment Method</Label>
                        <Select 
                          name="payment_method" 
                          value={formData.payment_method}
                          onValueChange={(value) => handleSelectChange('payment_method', value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select method" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="cash">Cash</SelectItem>
                            <SelectItem value="credit_card">Credit Card</SelectItem>
                            <SelectItem value="debit_card">Debit Card</SelectItem>
                            <SelectItem value="insurance">Insurance</SelectItem>
                            <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="grid gap-2">
                        <Label>Payment Date</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="justify-start text-left font-normal"
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {formData.payment_date 
                                ? format(new Date(formData.payment_date), 'PPP')
                                : <span>Pick a date</span>
                              }
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar
                              mode="single"
                              selected={formData.payment_date ? new Date(formData.payment_date) : undefined}
                              onSelect={(date) => handleDateChange('payment_date', date)}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                  )}
                  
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
                    <Button type="submit">{isEditing ? 'Update Invoice' : 'Create Invoice'}</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
            
            {/* View Invoice Dialog */}
            <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
              <DialogContent className="max-w-3xl">
                <DialogHeader>
                  <DialogTitle>Invoice Details</DialogTitle>
                </DialogHeader>
                
                {selectedBilling && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="text-xl font-bold">Invoice #{selectedBilling.invoice_number}</h2>
                        <p className="text-muted-foreground">
                          Patient: {selectedBilling.patient?.first_name} {selectedBilling.patient?.last_name}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">Issue Date: {format(new Date(selectedBilling.issue_date), 'MMM dd, yyyy')}</p>
                        {selectedBilling.due_date && (
                          <p className="text-muted-foreground">Due Date: {format(new Date(selectedBilling.due_date), 'MMM dd, yyyy')}</p>
                        )}
                        <p className="mt-2">{getStatusBadge(selectedBilling.payment_status)}</p>
                      </div>
                    </div>
                    
                    <div className="border rounded-md">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Description</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead className="text-right">Quantity</TableHead>
                            <TableHead className="text-right">Unit Price</TableHead>
                            <TableHead className="text-right">Discount</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {selectedBilling.billing_items && selectedBilling.billing_items.length > 0 ? (
                            selectedBilling.billing_items.map((item) => (
                              <TableRow key={item.id}>
                                <TableCell className="font-medium">{item.item_description}</TableCell>
                                <TableCell className="capitalize">{item.item_type}</TableCell>
                                <TableCell className="text-right">{item.quantity}</TableCell>
                                <TableCell className="text-right">${item.unit_price.toFixed(2)}</TableCell>
                                <TableCell className="text-right">${(item.discount || 0).toFixed(2)}</TableCell>
                                <TableCell className="text-right">${item.total_price.toFixed(2)}</TableCell>
                              </TableRow>
                            ))
                          ) : (
                            <TableRow>
                              <TableCell colSpan={6} className="text-center py-4">No items found for this invoice.</TableCell>
                            </TableRow>
                          )}
                          
                          <TableRow>
                            <TableCell colSpan={4}></TableCell>
                            <TableCell className="text-right font-bold">Total:</TableCell>
                            <TableCell className="text-right font-bold">${selectedBilling.total_amount.toFixed(2)}</TableCell>
                          </TableRow>
                          {selectedBilling.paid_amount !== null && (
                            <>
                              <TableRow>
                                <TableCell colSpan={4}></TableCell>
                                <TableCell className="text-right font-medium">Paid Amount:</TableCell>
                                <TableCell className="text-right">${selectedBilling.paid_amount.toFixed(2)}</TableCell>
                              </TableRow>
                              <TableRow>
                                <TableCell colSpan={4}></TableCell>
                                <TableCell className="text-right font-medium">Balance:</TableCell>
                                <TableCell className="text-right">${(selectedBilling.total_amount - selectedBilling.paid_amount).toFixed(2)}</TableCell>
                              </TableRow>
                            </>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                    
                    {selectedBilling.notes && (
                      <div className="border rounded-md p-4">
                        <h3 className="font-medium mb-2">Notes</h3>
                        <p className="text-sm text-muted-foreground">{selectedBilling.notes}</p>
                      </div>
                    )}
                    
                    <div className="flex justify-between">
                      <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
                        Close
                      </Button>
                      
                      <div className="flex gap-2">
                        {selectedBilling.payment_status === 'pending' && (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button>
                                <DollarSign className="mr-2 h-4 w-4" />
                                Record Payment
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-md">
                              <DialogHeader>
                                <DialogTitle>Record Payment</DialogTitle>
                                <DialogDescription>
                                  Record a payment for invoice #{selectedBilling.invoice_number}
                                </DialogDescription>
                              </DialogHeader>
                              
                              <div className="space-y-4">
                                <div className="grid gap-2">
                                  <Label htmlFor="paid_amount">Amount</Label>
                                  <Input
                                    id="paid_amount"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    placeholder="0.00"
                                    defaultValue={selectedBilling.total_amount.toFixed(2)}
                                  />
                                </div>
                                
                                <div className="grid gap-2">
                                  <Label htmlFor="payment_method">Payment Method</Label>
                                  <Select defaultValue="cash">
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select method" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="cash">Cash</SelectItem>
                                      <SelectItem value="credit_card">Credit Card</SelectItem>
                                      <SelectItem value="debit_card">Debit Card</SelectItem>
                                      <SelectItem value="insurance">Insurance</SelectItem>
                                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                                      <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                
                                <DialogFooter>
                                  <Button onClick={() => {
                                    const amountInput = document.getElementById('paid_amount') as HTMLInputElement;
                                    const methodSelect = document.querySelector('[data-radix-select-value-id]') as HTMLSelectElement;
                                    
                                    if (amountInput && methodSelect) {
                                      const amount = parseFloat(amountInput.value);
                                      const method = methodSelect.value || 'cash';
                                      
                                      handleRecordPayment(selectedBilling.id, amount, method);
                                      setViewDialogOpen(false);
                                    }
                                  }}>
                                    Confirm Payment
                                  </Button>
                                </DialogFooter>
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                        
                        <Button variant="secondary">
                          <Download className="mr-2 h-4 w-4" />
                          Download PDF
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </div>
        
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
              <Receipt className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalBillings}</div>
              <p className="text-xs text-muted-foreground mt-1">
                All billing records
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
              <CreditCard className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${pendingAmount.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Outstanding payments
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${paidAmount.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Collected payments
              </p>
            </CardContent>
          </Card>
        </div>
        
        <TabsContent value="invoices" className="space-y-6">
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Issue Date</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10">Loading...</TableCell>
                  </TableRow>
                ) : billings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10">No invoices found. Create your first invoice!</TableCell>
                  </TableRow>
                ) : (
                  billings.map((billing) => (
                    <TableRow key={billing.id}>
                      <TableCell className="font-medium">{billing.invoice_number}</TableCell>
                      <TableCell>
                        {billing.patient 
                          ? `${billing.patient.first_name} ${billing.patient.last_name}`
                          : 'Unknown'
                        }
                      </TableCell>
                      <TableCell>
                        {format(new Date(billing.issue_date), 'MMM dd, yyyy')}
                      </TableCell>
                      <TableCell>
                        {billing.due_date 
                          ? format(new Date(billing.due_date), 'MMM dd, yyyy')
                          : 'N/A'
                        }
                      </TableCell>
                      <TableCell className="text-right">${billing.total_amount.toFixed(2)}</TableCell>
                      <TableCell>{getStatusBadge(billing.payment_status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleViewBilling(billing)}
                            title="View Invoice"
                          >
                            <Receipt className="h-4 w-4" />
                          </Button>
                          
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleEdit(billing)}
                            title="Edit Invoice"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => setDeleteId(billing.id)}
                                title="Delete Invoice"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently delete invoice #{billing.invoice_number}.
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
        
        <TabsContent value="payments" className="space-y-6">
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Payment Date</TableHead>
                  <TableHead>Payment Method</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10">Loading...</TableCell>
                  </TableRow>
                ) : billings.filter(b => b.payment_status === 'paid').length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10">No payments found.</TableCell>
                  </TableRow>
                ) : (
                  billings
                    .filter(b => b.payment_status === 'paid')
                    .map((billing) => (
                      <TableRow key={billing.id}>
                        <TableCell className="font-medium">{billing.invoice_number}</TableCell>
                        <TableCell>
                          {billing.patient 
                            ? `${billing.patient.first_name} ${billing.patient.last_name}`
                            : 'Unknown'
                          }
                        </TableCell>
                        <TableCell>
                          {billing.payment_date 
                            ? format(new Date(billing.payment_date), 'MMM dd, yyyy')
                            : 'N/A'
                          }
                        </TableCell>
                        <TableCell className="capitalize">
                          {billing.payment_method || 'N/A'}
                        </TableCell>
                        <TableCell className="text-right">${(billing.paid_amount || 0).toFixed(2)}</TableCell>
                        <TableCell>{getStatusBadge(billing.payment_status)}</TableCell>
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

export default BillingPage;
