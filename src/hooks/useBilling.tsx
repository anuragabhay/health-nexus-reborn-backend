
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/components/ui/use-toast';
import type { Billing, BillingItem, Patient } from '@/components/health-data/types';

export const useBilling = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [billings, setBillings] = useState<Billing[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [currentBilling, setCurrentBilling] = useState<Billing | null>(null);
  const [billItems, setBillItems] = useState<BillingItem[]>([]);
  const [formData, setFormData] = useState({
    id: '',
    patient_id: '',
    invoice_number: generateInvoiceNumber(),
    issue_date: new Date().toISOString(),
    due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
    total_amount: 0,
    paid_amount: 0,
    payment_date: '',
    payment_method: '',
    payment_status: 'pending' as 'pending' | 'partial' | 'paid' | 'overdue' | 'cancelled',
    notes: ''
  });
  const [itemFormData, setItemFormData] = useState({
    id: '',
    billing_id: '',
    item_type: '',
    item_description: '',
    quantity: 1,
    unit_price: 0,
    discount: 0,
    total_price: 0
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingItem, setIsEditingItem] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);

  // Generate invoice number
  function generateInvoiceNumber() {
    const date = new Date();
    const year = date.getFullYear().toString().substring(2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `INV-${year}${month}-${randomNum}`;
  }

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
    
    if (error) {
      toast({
        title: "Error",
        description: `Failed to fetch billing items: ${error.message}`,
        variant: "destructive",
      });
      return [];
    }
    
    setBillItems(data || []);
    return data;
  };

  const resetBillingForm = () => {
    setFormData({
      id: '',
      patient_id: '',
      invoice_number: generateInvoiceNumber(),
      issue_date: new Date().toISOString(),
      due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      total_amount: 0,
      paid_amount: 0,
      payment_date: '',
      payment_method: '',
      payment_status: 'pending',
      notes: ''
    });
    setIsEditing(false);
  };

  const resetItemForm = (billingId: string = '') => {
    setItemFormData({
      id: '',
      billing_id: billingId,
      item_type: '',
      item_description: '',
      quantity: 1,
      unit_price: 0,
      discount: 0,
      total_price: 0
    });
    setIsEditingItem(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleItemInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    let updatedData = { ...itemFormData, [name]: value };
    
    // Auto-calculate total price when quantity or unit price changes
    if (name === 'quantity' || name === 'unit_price' || name === 'discount') {
      const quantity = name === 'quantity' ? Number(value) : itemFormData.quantity;
      const unitPrice = name === 'unit_price' ? Number(value) : itemFormData.unit_price;
      const discount = name === 'discount' ? Number(value) : itemFormData.discount;
      
      const totalBeforeDiscount = quantity * unitPrice;
      const totalPrice = totalBeforeDiscount - (totalBeforeDiscount * discount / 100);
      
      updatedData = { ...updatedData, total_price: totalPrice };
    }
    
    setItemFormData(updatedData);
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (name: string, date: Date | undefined) => {
    if (date) {
      setFormData(prev => ({ ...prev, [name]: date.toISOString() }));
    }
  };

  const handleBillingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const billingData = {
        patient_id: formData.patient_id,
        invoice_number: formData.invoice_number,
        issue_date: formData.issue_date,
        due_date: formData.due_date || null,
        total_amount: formData.total_amount,
        paid_amount: formData.paid_amount || 0,
        payment_date: formData.payment_date || null,
        payment_method: formData.payment_method || null,
        payment_status: formData.payment_status,
        notes: formData.notes || null
      };
      
      if (isEditing) {
        // Update existing billing
        const { error } = await supabase
          .from('billings')
          .update(billingData)
          .eq('id', formData.id);
        
        if (error) throw error;
        toast({
          title: "Success",
          description: "Billing updated successfully",
        });
      } else {
        // Create new billing
        const { data, error } = await supabase
          .from('billings')
          .insert(billingData)
          .select();
        
        if (error) throw error;
        
        if (data && data.length > 0) {
          setCurrentBilling(data[0]);
        }
        
        toast({
          title: "Success",
          description: "Billing created successfully",
        });
      }
      
      // Refetch data and reset form
      resetBillingForm();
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

  const handleItemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const itemData = {
        billing_id: itemFormData.billing_id,
        item_type: itemFormData.item_type,
        item_description: itemFormData.item_description,
        quantity: itemFormData.quantity,
        unit_price: itemFormData.unit_price,
        total_price: itemFormData.total_price,
        discount: itemFormData.discount || 0
      };
      
      let newTotalAmount = 0;
      
      if (isEditingItem) {
        // Get the current item to find the price difference
        const { data: oldItemData } = await supabase
          .from('billing_items')
          .select('total_price')
          .eq('id', itemFormData.id)
          .single();
        
        // Update existing item
        const { error } = await supabase
          .from('billing_items')
          .update(itemData)
          .eq('id', itemFormData.id);
        
        if (error) throw error;
        
        // Update billing total amount
        if (oldItemData) {
          const priceDifference = itemFormData.total_price - oldItemData.total_price;
          
          // Get current billing total
          const { data: billingData } = await supabase
            .from('billings')
            .select('total_amount')
            .eq('id', itemFormData.billing_id)
            .single();
          
          if (billingData) {
            newTotalAmount = billingData.total_amount + priceDifference;
            await supabase
              .from('billings')
              .update({ total_amount: newTotalAmount })
              .eq('id', itemFormData.billing_id);
          }
        }
        
        toast({
          title: "Success",
          description: "Billing item updated successfully",
        });
      } else {
        // Create new item
        const { error } = await supabase
          .from('billing_items')
          .insert(itemData);
        
        if (error) throw error;
        
        // Update billing total amount
        const { data: billingData } = await supabase
          .from('billings')
          .select('total_amount')
          .eq('id', itemFormData.billing_id)
          .single();
        
        if (billingData) {
          newTotalAmount = billingData.total_amount + itemFormData.total_price;
          await supabase
            .from('billings')
            .update({ total_amount: newTotalAmount })
            .eq('id', itemFormData.billing_id);
        }
        
        toast({
          title: "Success",
          description: "Billing item added successfully",
        });
      }
      
      // Refetch items and reset form
      if (itemFormData.billing_id) {
        await fetchBillingItems(itemFormData.billing_id);
      }
      resetItemForm();
      setItemDialogOpen(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleBillingEdit = (billing: Billing) => {
    setFormData({
      id: billing.id,
      patient_id: billing.patient_id,
      invoice_number: billing.invoice_number,
      issue_date: billing.issue_date,
      due_date: billing.due_date || '',
      total_amount: billing.total_amount,
      paid_amount: billing.paid_amount || 0,
      payment_date: billing.payment_date || '',
      payment_method: billing.payment_method || '',
      payment_status: billing.payment_status,
      notes: billing.notes || ''
    });
    setIsEditing(true);
    setDialogOpen(true);
  };

  const handleItemEdit = (item: BillingItem) => {
    setItemFormData({
      id: item.id,
      billing_id: item.billing_id,
      item_type: item.item_type,
      item_description: item.item_description,
      quantity: item.quantity,
      unit_price: item.unit_price,
      discount: item.discount || 0,
      total_price: item.total_price
    });
    setIsEditingItem(true);
    setItemDialogOpen(true);
  };

  const handleDeleteBilling = async () => {
    if (!deleteId) return;
    
    try {
      // First, delete all associated billing items
      const { error: itemsError } = await supabase
        .from('billing_items')
        .delete()
        .eq('billing_id', deleteId);
      
      if (itemsError) throw itemsError;
      
      // Then delete the billing
      const { error } = await supabase
        .from('billings')
        .delete()
        .eq('id', deleteId);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Billing and all items deleted successfully",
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

  const handleDeleteItem = async () => {
    if (!deleteItemId) return;
    
    try {
      // Get the item to find the price
      const { data: itemData } = await supabase
        .from('billing_items')
        .select('billing_id, total_price')
        .eq('id', deleteItemId)
        .single();
      
      if (!itemData) throw new Error("Item not found");
      
      // Delete the item
      const { error } = await supabase
        .from('billing_items')
        .delete()
        .eq('id', deleteItemId);
      
      if (error) throw error;
      
      // Update billing total amount
      const { data: billingData } = await supabase
        .from('billings')
        .select('total_amount')
        .eq('id', itemData.billing_id)
        .single();
      
      if (billingData) {
        const newTotalAmount = Math.max(billingData.total_amount - itemData.total_price, 0);
        await supabase
          .from('billings')
          .update({ total_amount: newTotalAmount })
          .eq('id', itemData.billing_id);
      }
      
      toast({
        title: "Success",
        description: "Billing item deleted successfully",
      });
      
      // Refetch items
      if (itemData.billing_id) {
        await fetchBillingItems(itemData.billing_id);
      }
      setDeleteItemId(null);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const viewBillingDetails = async (billing: Billing) => {
    setCurrentBilling(billing);
    await fetchBillingItems(billing.id);
  };

  // Generate invoice PDF (this would be a placeholder for actual PDF generation)
  const generateInvoice = (billing: Billing) => {
    toast({
      title: "PDF Generation",
      description: `Generating invoice for ${billing.invoice_number}`,
    });
    // In a real app, this would generate and download a PDF
  };

  return {
    billings,
    patients,
    billItems,
    currentBilling,
    setCurrentBilling,
    formData,
    setFormData,
    itemFormData,
    setItemFormData,
    isLoading,
    isEditing,
    isEditingItem,
    dialogOpen,
    setDialogOpen,
    itemDialogOpen,
    setItemDialogOpen,
    deleteId,
    setDeleteId,
    deleteItemId,
    setDeleteItemId,
    resetBillingForm,
    resetItemForm,
    handleInputChange,
    handleItemInputChange,
    handleSelectChange,
    handleDateChange,
    handleBillingSubmit,
    handleItemSubmit,
    handleBillingEdit,
    handleItemEdit,
    handleDeleteBilling,
    handleDeleteItem,
    viewBillingDetails,
    fetchBillingItems,
    generateInvoice
  };
};
