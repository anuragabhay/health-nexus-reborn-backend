
import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { DatePickerWrapper } from "@/components/ui/date-picker-wrapper";
import { format } from "date-fns";
import { Download, Printer, Receipt, CreditCard, DollarSign, Search, Plus, FileText, Filter, X } from "lucide-react";

interface BillingItemFormData {
  id?: string;
  patient_id: string;
  item_name: string;
  item_category: string;
  quantity: number;
  unit_price: number;
  total_price?: number;
  billing_date: Date;
  payment_status: string;
  payment_method?: string;
  notes?: string;
}

interface DatabaseBillingItem {
  id: string;
  billing_id: string;
  item_description: string;
  item_type: string;
  item_id?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  discount?: number;
  created_at: string;
  updated_at: string;
  payment_status?: string;
}

interface BillingItem extends BillingItemFormData {
  id: string;
  created_at: string;
  updated_at: string;
}

interface DatabaseInvoice {
  id: string;
  invoice_number: string;
  patient_id: string;
  issue_date: string;
  due_date: string | null;
  total_amount: number;
  payment_status: string;
  created_at: string;
  patient?: Patient;
}

interface Invoice {
  id: string;
  invoice_number: string;
  patient_id: string;
  invoice_date: string;
  due_date: string;
  total_amount: number;
  payment_status: string;
  created_at: string;
  patient?: Patient;
}

interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  patient_id?: string;
}

export default function BillingPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("invoices");
  const [isLoading, setIsLoading] = useState(true);
  const [billingItems, setBillingItems] = useState<BillingItem[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState<Date | undefined>(undefined);
  const [selectedPatient, setSelectedPatient] = useState<string>("");
  const [invoiceItems, setInvoiceItems] = useState<BillingItem[]>([]);
  const [invoiceDate, setInvoiceDate] = useState<Date>(new Date());
  const [dueDate, setDueDate] = useState<Date>(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)); // 7 days from now
  
  const [formData, setFormData] = useState<BillingItemFormData>({
    patient_id: "",
    item_name: "",
    item_category: "consultation",
    quantity: 1,
    unit_price: 0,
    billing_date: new Date(),
    payment_status: "pending",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const { data: billingData, error: billingError } = await supabase
        .from("billing_items")
        .select("*");

      if (billingError) throw billingError;
      
      const transformedBillingItems: BillingItem[] = billingData ? billingData.map((item: DatabaseBillingItem) => ({
        id: item.id,
        patient_id: item.billing_id,
        item_name: item.item_description,
        item_category: item.item_type,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: item.total_price,
        billing_date: new Date(item.created_at),
        payment_status: "pending",
        created_at: item.created_at,
        updated_at: item.updated_at
      })) : [];
      
      setBillingItems(transformedBillingItems);

      const { data: invoiceData, error: invoiceError } = await supabase
        .from("billings")
        .select(`
          *,
          patient:patients(id, first_name, last_name)
        `);

      if (invoiceError) throw invoiceError;
      
      const transformedInvoices: Invoice[] = invoiceData ? invoiceData.map((item: DatabaseInvoice) => ({
        id: item.id,
        invoice_number: item.invoice_number,
        patient_id: item.patient_id,
        invoice_date: item.issue_date,
        due_date: item.due_date || '',
        total_amount: item.total_amount,
        payment_status: item.payment_status,
        created_at: item.created_at,
        patient: item.patient
      })) : [];
      
      setInvoices(transformedInvoices);

      const { data: patientData, error: patientError } = await supabase
        .from("patients")
        .select("id, first_name, last_name");

      if (patientError) throw patientError;
      setPatients(patientData || []);
    } catch (error: any) {
      toast({
        title: "Error fetching data",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      if (name === "quantity" || name === "unit_price") {
        const quantity = name === "quantity" ? parseInt(value) || 0 : prev.quantity;
        const unitPrice = name === "unit_price" ? parseFloat(value) || 0 : prev.unit_price;
        return {
          ...prev,
          [name]: name === "quantity" ? parseInt(value) || 0 : parseFloat(value) || 0,
          total_price: quantity * unitPrice,
        };
      }
      return { ...prev, [name]: value };
    });
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (date: Date | undefined) => {
    setFormData((prev) => ({ ...prev, billing_date: date || new Date() }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.patient_id || !formData.item_name) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      
      const totalPrice = formData.quantity * formData.unit_price;
      
      const billingItemData = {
        billing_id: formData.patient_id,
        item_description: formData.item_name,
        item_type: formData.item_category,
        quantity: formData.quantity,
        unit_price: formData.unit_price,
        total_price: totalPrice
      };
      
      const { data, error } = await supabase
        .from("billing_items")
        .insert(billingItemData)
        .select();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Billing item added successfully",
      });

      setFormData({
        patient_id: "",
        item_name: "",
        item_category: "consultation",
        quantity: 1,
        unit_price: 0,
        billing_date: new Date(),
        payment_status: "pending",
      });
      
      setIsDialogOpen(false);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateInvoice = async () => {
    if (!selectedPatient || invoiceItems.length === 0) {
      toast({
        title: "Validation Error",
        description: "Please select a patient and add items to the invoice",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      
      const totalAmount = invoiceItems.reduce((sum, item) => sum + (item.total_price || 0), 0);
      
      const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`;
      
      const { data: invoiceData, error: invoiceError } = await supabase
        .from("billings")
        .insert({
          invoice_number: invoiceNumber,
          patient_id: selectedPatient,
          issue_date: invoiceDate.toISOString(),
          due_date: dueDate.toISOString(),
          total_amount: totalAmount,
          payment_status: "pending",
        })
        .select();

      if (invoiceError) throw invoiceError;
      
      if (invoiceData && invoiceData.length > 0) {
        const billingId = invoiceData[0].id;
        
        for (const item of invoiceItems) {
          // Here's the fix - we need to update using fields that exist in the billing_items table
          // Instead of using payment_status, we'll use a field that exists in the table
          // We can add a note to indicate the item is invoiced
          const updatedItem = {
            item_description: `${item.item_name} (Invoiced)`,
            // If there's no payment_status field in billing_items table, we can't update it directly
            // We might need to store this information elsewhere or add it to the database schema
          };
          
          const { error: updateError } = await supabase
            .from("billing_items")
            .update(updatedItem)
            .eq("id", item.id);
            
          if (updateError) throw updateError;
        }
      }

      toast({
        title: "Success",
        description: "Invoice created successfully",
      });

      setSelectedPatient("");
      setInvoiceItems([]);
      setInvoiceDate(new Date());
      setDueDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
      setIsInvoiceDialogOpen(false);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddItemToInvoice = (item: BillingItem) => {
    if (invoiceItems.some(i => i.id === item.id)) {
      toast({
        title: "Item already added",
        description: "This item is already in the invoice",
        variant: "destructive",
      });
      return;
    }
    
    setInvoiceItems(prev => [...prev, item]);
    
    if (!selectedPatient) {
      setSelectedPatient(item.patient_id);
    } else if (selectedPatient !== item.patient_id) {
      toast({
        title: "Different patient",
        description: "This item belongs to a different patient",
        variant: "destructive",
      });
      return;
    }
  };

  const handleRemoveItemFromInvoice = (itemId: string) => {
    setInvoiceItems(prev => prev.filter(item => item.id !== itemId));
  };

  const filteredBillingItems = billingItems.filter(item => {
    const matchesSearch = searchQuery === "" || 
      item.patient_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.item_name.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || item.payment_status === statusFilter;
    
    const matchesDate = !dateFilter || 
      new Date(item.billing_date).toDateString() === dateFilter.toDateString();
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = searchQuery === "" || 
      invoice.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.patient?.first_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.patient?.last_name.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || invoice.payment_status === statusFilter;
    
    const matchesDate = !dateFilter || 
      new Date(invoice.invoice_date).toDateString() === dateFilter.toDateString();
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const resetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setDateFilter(undefined);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400";
      case "pending":
        return "text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "overdue":
        return "text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400";
      case "invoiced":
        return "text-blue-600 bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400";
      default:
        return "text-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-gray-400";
    }
  };

  const calculateTotalAmount = () => {
    return invoiceItems.reduce((sum, item) => sum + (item.total_price || 0), 0).toFixed(2);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Billing & Invoices</h1>
          <p className="text-muted-foreground">
            Manage patient billing, create invoices, and track payments
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Billing Item
          </Button>
          <Button onClick={() => setIsInvoiceDialogOpen(true)} variant="outline">
            <FileText className="mr-2 h-4 w-4" />
            Create Invoice
          </Button>
        </div>
      </div>

      <Tabs defaultValue="invoices" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="billing-items">Billing Items</TabsTrigger>
        </TabsList>

        <div className="flex flex-col md:flex-row gap-2 my-4">
          <div className="relative flex-1">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
              <SelectItem value="invoiced">Invoiced</SelectItem>
            </SelectContent>
          </Select>
          <div className="w-[180px]">
            <DatePicker
              date={dateFilter}
              setDate={setDateFilter}
              placeholder="Filter by date"
            />
          </div>
          {(searchQuery || statusFilter !== "all" || dateFilter) && (
            <Button variant="ghost" size="icon" onClick={resetFilters}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        <TabsContent value="invoices" className="space-y-4">
          <Card>
            <CardHeader className="p-4">
              <CardTitle>Invoices</CardTitle>
              <CardDescription>
                View and manage patient invoices
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-4 space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center space-x-4">
                      <Skeleton className="h-12 w-12 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-[250px]" />
                        <Skeleton className="h-4 w-[200px]" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice #</TableHead>
                      <TableHead>Patient</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInvoices.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          No invoices found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredInvoices.map((invoice) => (
                        <TableRow key={invoice.id}>
                          <TableCell className="font-medium">{invoice.invoice_number}</TableCell>
                          <TableCell>
                            {invoice.patient ? 
                              `${invoice.patient.first_name} ${invoice.patient.last_name}` : 
                              "Unknown Patient"}
                          </TableCell>
                          <TableCell>{format(new Date(invoice.invoice_date), "MMM dd, yyyy")}</TableCell>
                          <TableCell>{format(new Date(invoice.due_date), "MMM dd, yyyy")}</TableCell>
                          <TableCell>${invoice.total_amount.toFixed(2)}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.payment_status)}`}>
                              {invoice.payment_status.charAt(0).toUpperCase() + invoice.payment_status.slice(1)}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon">
                                <Printer className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon">
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing-items" className="space-y-4">
          <Card>
            <CardHeader className="p-4">
              <CardTitle>Billing Items</CardTitle>
              <CardDescription>
                Individual billable items for patients
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-4 space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center space-x-4">
                      <Skeleton className="h-12 w-12 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-[250px]" />
                        <Skeleton className="h-4 w-[200px]" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient ID</TableHead>
                      <TableHead>Item</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBillingItems.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          No billing items found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredBillingItems.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.patient_id}</TableCell>
                          <TableCell>{item.item_name}</TableCell>
                          <TableCell>
                            <span className="capitalize">{item.item_category}</span>
                          </TableCell>
                          <TableCell>{format(new Date(item.billing_date), "MMM dd, yyyy")}</TableCell>
                          <TableCell>${(item.total_price || item.unit_price * item.quantity).toFixed(2)}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.payment_status)}`}>
                              {item.payment_status.charAt(0).toUpperCase() + item.payment_status.slice(1)}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => handleAddItemToInvoice(item)}
                                disabled={item.payment_status !== "pending"}
                              >
                                <FileText className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[525px]">
          <DialogHeader>
            <DialogTitle>Add Billing Item</DialogTitle>
            <DialogDescription>
              Add a new billable item for a patient
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="patient_id" className="text-right">
                  Patient
                </Label>
                <Select
                  value={formData.patient_id}
                  onValueChange={(value) => handleSelectChange("patient_id", value)}
                >
                  <SelectTrigger className="col-span-3">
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
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="item_name" className="text-right">
                  Item Name
                </Label>
                <Input
                  id="item_name"
                  name="item_name"
                  value={formData.item_name}
                  onChange={handleInputChange}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="item_category" className="text-right">
                  Category
                </Label>
                <Select
                  value={formData.item_category}
                  onValueChange={(value) => handleSelectChange("item_category", value)}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="consultation">Consultation</SelectItem>
                    <SelectItem value="procedure">Procedure</SelectItem>
                    <SelectItem value="laboratory">Laboratory</SelectItem>
                    <SelectItem value="radiology">Radiology</SelectItem>
                    <SelectItem value="medication">Medication</SelectItem>
                    <SelectItem value="supplies">Supplies</SelectItem>
                    <SelectItem value="room">Room Charges</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="quantity" className="text-right">
                  Quantity
                </Label>
                <Input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="unit_price" className="text-right">
                  Unit Price
                </Label>
                <Input
                  id="unit_price"
                  name="unit_price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.unit_price}
                  onChange={handleInputChange}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="total_price" className="text-right">
                  Total Price
                </Label>
                <Input
                  id="total_price"
                  value={(formData.quantity * formData.unit_price).toFixed(2)}
                  readOnly
                  className="col-span-3 bg-muted"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="billing_date" className="text-right">
                  Billing Date
                </Label>
                <div className="col-span-3">
                  <DatePickerWrapper
                    date={formData.billing_date}
                    setDate={handleDateChange}
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="payment_status" className="text-right">
                  Status
                </Label>
                <Select
                  value={formData.payment_status}
                  onValueChange={(value) => handleSelectChange("payment_status", value)}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {formData.payment_status === "paid" && (
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="payment_method" className="text-right">
                    Payment Method
                  </Label>
                  <Select
                    value={formData.payment_method || ""}
                    onValueChange={(value) => handleSelectChange("payment_method", value)}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select payment method" />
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
              )}
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="notes" className="text-right">
                  Notes
                </Label>
                <Input
                  id="notes"
                  name="notes"
                  value={formData.notes || ""}
                  onChange={handleInputChange}
                  className="col-span-3"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isInvoiceDialogOpen} onOpenChange={setIsInvoiceDialogOpen}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Create Invoice</DialogTitle>
            <DialogDescription>
              Create a new invoice for a patient
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="patient" className="text-right">
                Patient
              </Label>
              <Select
                value={selectedPatient}
                onValueChange={setSelectedPatient}
                disabled={invoiceItems.length > 0}
              >
                <SelectTrigger className="col-span-3">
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
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="invoice_date" className="text-right">
                Invoice Date
              </Label>
              <div className="col-span-3">
                <DatePickerWrapper
                  date={invoiceDate}
                  setDate={setInvoiceDate}
                />
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="due_date" className="text-right">
                Due Date
              </Label>
              <div className="col-span-3">
                <DatePickerWrapper
                  date={dueDate}
                  setDate={setDueDate}
                />
              </div>
            </div>

            <div className="border rounded-md p-4 mt-4">
              <h3 className="font-medium mb-2">Invoice Items</h3>
              {invoiceItems.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No items added yet. Add items from the Billing Items tab.
                </p>
              ) : (
                <div className="space-y-4">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Unit Price</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {invoiceItems.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>{item.item_name}</TableCell>
                          <TableCell className="capitalize">{item.item_category}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell>${item.unit_price.toFixed(2)}</TableCell>
                          <TableCell>${(item.total_price || item.unit_price * item.quantity).toFixed(2)}</TableCell>
                          <TableCell>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleRemoveItemFromInvoice(item.id)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow>
                        <TableCell colSpan={4} className="text-right font-medium">
                          Total:
                        </TableCell>
                        <TableCell className="font-bold">
                          ${calculateTotalAmount()}
                        </TableCell>
                        <TableCell></TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button 
              onClick={handleCreateInvoice} 
              disabled={isSubmitting || invoiceItems.length === 0}
            >
              {isSubmitting ? "Creating..." : "Create Invoice"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
