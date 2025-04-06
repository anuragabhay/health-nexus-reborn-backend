
import { useState } from 'react';
import { format } from 'date-fns';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { 
  Dialog, DialogContent, DialogDescription, DialogFooter, 
  DialogHeader, DialogTitle, DialogTrigger 
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, 
  AlertDialogTitle, AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import { 
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle 
} from '@/components/ui/card';
import { 
  Tabs, TabsContent, TabsList, TabsTrigger 
} from '@/components/ui/tabs';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { 
  PlusCircle, PlusSquare, FileText, FileEdit, Trash2, CalendarIcon, 
  ArrowLeft, CreditCard, ReceiptText, Download, DollarSign
} from 'lucide-react';
import { useBilling } from '@/hooks/useBilling';

const BillingPage = () => {
  const [activeTab, setActiveTab] = useState('billings');
  
  const {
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
  } = useBilling();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge variant="outline" className="bg-green-500 text-white">Paid</Badge>;
      case 'partial':
        return <Badge variant="outline" className="bg-blue-500 text-white">Partial</Badge>;
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-500 text-white">Pending</Badge>;
      case 'overdue':
        return <Badge variant="outline" className="bg-red-500 text-white">Overdue</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="bg-gray-500 text-white">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Calculate dashboard metrics
  const totalInvoices = billings.length;
  const pendingInvoices = billings.filter(b => b.payment_status === 'pending').length;
  const overdueInvoices = billings.filter(b => b.payment_status === 'overdue').length;
  const totalRevenue = billings.reduce((sum, b) => sum + (b.paid_amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Billing & Invoices</h1>
          <p className="text-muted-foreground">
            Manage patient billing, invoices, and payments.
          </p>
        </div>
        
        {activeTab === 'billings' && !currentBilling && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetBillingForm}>
                <PlusCircle className="mr-2 h-4 w-4" />
                New Invoice
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>{isEditing ? 'Edit Invoice' : 'Create New Invoice'}</DialogTitle>
                <DialogDescription>
                  {isEditing 
                    ? 'Update the details of the existing invoice.' 
                    : 'Enter the details for the new invoice.'}
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleBillingSubmit} className="space-y-4">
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
                
                <div className="grid grid-cols-2 gap-4">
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
                        <SelectItem value="partial">Partial</SelectItem>
                        <SelectItem value="paid">Paid</SelectItem>
                        <SelectItem value="overdue">Overdue</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="paid_amount">Paid Amount</Label>
                    <Input
                      id="paid_amount"
                      name="paid_amount"
                      type="number"
                      value={formData.paid_amount}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                
                {formData.payment_status === 'paid' || formData.payment_status === 'partial' ? (
                  <div className="grid grid-cols-2 gap-4">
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
                    
                    <div className="grid gap-2">
                      <Label htmlFor="payment_method">Payment Method</Label>
                      <Select 
                        name="payment_method" 
                        value={formData.payment_method || ''}
                        onValueChange={(value) => handleSelectChange('payment_method', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select method" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cash">Cash</SelectItem>
                          <SelectItem value="credit_card">Credit Card</SelectItem>
                          <SelectItem value="debit_card">Debit Card</SelectItem>
                          <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                          <SelectItem value="insurance">Insurance</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                ) : null}
                
                <div className="grid gap-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    value={formData.notes || ''}
                    onChange={handleInputChange}
                    rows={3}
                  />
                </div>
                
                <DialogFooter>
                  <Button type="submit">{isEditing ? 'Update Invoice' : 'Create Invoice'}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
        
        {currentBilling && (
          <Dialog open={itemDialogOpen} onOpenChange={setItemDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => resetItemForm(currentBilling.id)}>
                <PlusSquare className="mr-2 h-4 w-4" />
                Add Item
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>{isEditingItem ? 'Edit Billing Item' : 'Add Billing Item'}</DialogTitle>
                <DialogDescription>
                  {isEditingItem 
                    ? 'Update the details of the billing item.' 
                    : 'Enter the details for the new billing item.'}
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleItemSubmit} className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="item_type">Item Type</Label>
                  <Select 
                    name="item_type" 
                    value={itemFormData.item_type}
                    onValueChange={(value) => setItemFormData(prev => ({ ...prev, item_type: value }))}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select item type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="consultation">Consultation</SelectItem>
                      <SelectItem value="procedure">Procedure</SelectItem>
                      <SelectItem value="medication">Medication</SelectItem>
                      <SelectItem value="lab_test">Laboratory Test</SelectItem>
                      <SelectItem value="radiology">Radiology</SelectItem>
                      <SelectItem value="room_charge">Room Charge</SelectItem>
                      <SelectItem value="supplies">Medical Supplies</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="item_description">Description</Label>
                  <Input
                    id="item_description"
                    name="item_description"
                    value={itemFormData.item_description}
                    onChange={handleItemInputChange}
                    required
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input
                      id="quantity"
                      name="quantity"
                      type="number"
                      min="1"
                      value={itemFormData.quantity}
                      onChange={handleItemInputChange}
                      required
                    />
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="unit_price">Unit Price</Label>
                    <Input
                      id="unit_price"
                      name="unit_price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={itemFormData.unit_price}
                      onChange={handleItemInputChange}
                      required
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="discount">Discount (%)</Label>
                    <Input
                      id="discount"
                      name="discount"
                      type="number"
                      min="0"
                      max="100"
                      value={itemFormData.discount}
                      onChange={handleItemInputChange}
                    />
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="total_price">Total Price</Label>
                    <Input
                      id="total_price"
                      name="total_price"
                      type="number"
                      step="0.01"
                      value={itemFormData.total_price}
                      readOnly
                      className="bg-gray-50"
                    />
                  </div>
                </div>
                
                <DialogFooter>
                  <Button type="submit">{isEditingItem ? 'Update Item' : 'Add Item'}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>
      
      {currentBilling ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Button 
              variant="outline" 
              onClick={() => {
                setCurrentBilling(null);
                setActiveTab('billings');
              }}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Invoices
            </Button>
            
            <div className="flex gap-2">
              <Button 
                variant="outline"
                onClick={() => generateInvoice(currentBilling)}
              >
                <Download className="mr-2 h-4 w-4" />
                Download Invoice
              </Button>
            </div>
          </div>
          
          <Card>
            <CardHeader className="flex flex-row justify-between items-center">
              <div>
                <CardTitle>Invoice #{currentBilling.invoice_number}</CardTitle>
                <CardDescription>
                  {currentBilling.patient ? 
                    `Patient: ${currentBilling.patient.first_name} ${currentBilling.patient.last_name}` : 
                    'Unknown Patient'}
                </CardDescription>
              </div>
              {getStatusBadge(currentBilling.payment_status)}
            </CardHeader>
            
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium">Issue Date</h3>
                  <p>{format(new Date(currentBilling.issue_date), 'MMMM dd, yyyy')}</p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium">Due Date</h3>
                  <p>{currentBilling.due_date ? 
                    format(new Date(currentBilling.due_date), 'MMMM dd, yyyy') : 
                    'Not specified'}</p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium">Payment Status</h3>
                  <p>{currentBilling.payment_status.charAt(0).toUpperCase() + 
                    currentBilling.payment_status.slice(1)}</p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium">Payment Method</h3>
                  <p>{currentBilling.payment_method ? 
                    currentBilling.payment_method.replace('_', ' ')
                      .split(' ')
                      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                      .join(' ') : 
                    'Not specified'}</p>
                </div>
              </div>
              
              {/* Billing Items */}
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item Type</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="text-right">Quantity</TableHead>
                      <TableHead className="text-right">Unit Price</TableHead>
                      <TableHead className="text-right">Discount</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {billItems.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-4">
                          No items added to this invoice yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      billItems.map(item => (
                        <TableRow key={item.id}>
                          <TableCell>
                            {item.item_type.replace('_', ' ')
                              .split(' ')
                              .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                              .join(' ')}
                          </TableCell>
                          <TableCell>{item.item_description}</TableCell>
                          <TableCell className="text-right">{item.quantity}</TableCell>
                          <TableCell className="text-right">${item.unit_price.toFixed(2)}</TableCell>
                          <TableCell className="text-right">
                            {item.discount ? `${item.discount}%` : '0%'}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            ${item.total_price.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => handleItemEdit(item)}
                              >
                                <FileEdit className="h-4 w-4" />
                              </Button>
                              
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button 
                                    variant="ghost" 
                                    size="icon"
                                    onClick={() => setDeleteItemId(item.id)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      Are you sure you want to delete this item?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This action cannot be undone. The item will be permanently
                                      removed from the invoice.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel onClick={() => setDeleteItemId(null)}>
                                      Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDeleteItem}>
                                      Delete
                                    </AlertDialogAction>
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
            
            <CardFooter className="flex justify-between border-t p-4">
              <div>
                <p className="text-sm text-muted-foreground">Notes:</p>
                <p>{currentBilling.notes || 'No additional notes'}</p>
              </div>
              
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Total Amount:</p>
                <p className="text-xl font-bold">
                  ${currentBilling.total_amount.toFixed(2)}
                </p>
                {currentBilling.paid_amount > 0 && (
                  <>
                    <p className="text-sm text-muted-foreground mt-2">Amount Paid:</p>
                    <p className="text-lg font-semibold text-green-600">
                      ${currentBilling.paid_amount.toFixed(2)}
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">Balance Due:</p>
                    <p className="text-lg font-semibold text-red-600">
                      ${(currentBilling.total_amount - currentBilling.paid_amount).toFixed(2)}
                    </p>
                  </>
                )}
              </div>
            </CardFooter>
          </Card>
        </div>
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="flex justify-between items-center">
            <TabsList>
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="billings">Invoices</TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
                  <ReceiptText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalInvoices}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    All invoices in system
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Invoices</CardTitle>
                  <FileText className="h-4 w-4 text-yellow-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{pendingInvoices}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Awaiting payment
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Overdue Invoices</CardTitle>
                  <FileText className="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{overdueInvoices}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Past due date
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${totalRevenue.toFixed(2)}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Total payments received
                  </p>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Recent Invoices</CardTitle>
                <CardDescription>
                  Latest invoices created in the system
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice #</TableHead>
                      <TableHead>Patient</TableHead>
                      <TableHead>Issue Date</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-4">Loading...</TableCell>
                      </TableRow>
                    ) : billings.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-4">
                          No invoices found. Create your first invoice!
                        </TableCell>
                      </TableRow>
                    ) : (
                      billings.slice(0, 5).map(billing => (
                        <TableRow 
                          key={billing.id}
                          className="cursor-pointer hover:bg-gray-50"
                          onClick={() => viewBillingDetails(billing)}
                        >
                          <TableCell className="font-medium">
                            {billing.invoice_number}
                          </TableCell>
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
                              : 'Not set'
                            }
                          </TableCell>
                          <TableCell>
                            ${billing.total_amount.toFixed(2)}
                          </TableCell>
                          <TableCell>
                            {getStatusBadge(billing.payment_status)}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="billings" className="space-y-6">
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Issue Date</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Total Amount</TableHead>
                    <TableHead>Paid</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-10">Loading...</TableCell>
                    </TableRow>
                  ) : billings.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-10">
                        No invoices found. Create your first invoice!
                      </TableCell>
                    </TableRow>
                  ) : (
                    billings.map(billing => (
                      <TableRow key={billing.id}>
                        <TableCell 
                          className="font-medium cursor-pointer hover:underline"
                          onClick={() => viewBillingDetails(billing)}
                        >
                          {billing.invoice_number}
                        </TableCell>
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
                            : 'Not set'
                          }
                        </TableCell>
                        <TableCell>${billing.total_amount.toFixed(2)}</TableCell>
                        <TableCell>
                          {billing.paid_amount 
                            ? `$${billing.paid_amount.toFixed(2)}`
                            : '$0.00'
                          }
                        </TableCell>
                        <TableCell>{getStatusBadge(billing.payment_status)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => viewBillingDetails(billing)}
                            >
                              <FileText className="h-4 w-4" />
                            </Button>
                            
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => handleBillingEdit(billing)}
                            >
                              <FileEdit className="h-4 w-4" />
                            </Button>
                            
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="icon"
                                  onClick={() => setDeleteId(billing.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Are you sure you want to delete this invoice?
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. The invoice and all associated
                                    items will be permanently deleted.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel onClick={() => setDeleteId(null)}>
                                    Cancel
                                  </AlertDialogCancel>
                                  <AlertDialogAction onClick={handleDeleteBilling}>
                                    Delete
                                  </AlertDialogAction>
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
      )}
    </div>
  );
};

export default BillingPage;
