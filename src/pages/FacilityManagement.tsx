
import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, Trash2 } from "lucide-react";

const FacilityManagement = () => {
  const [wards, setWards] = useState([]);
  const [beds, setBeds] = useState([]);
  const [newWard, setNewWard] = useState({ name: "", description: "", capacity: 0 });
  const [newBed, setNewBed] = useState({ ward_id: "", status: "available", notes: "", bed_number: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedWardId, setSelectedWardId] = useState("");
  const [isWardDialogOpen, setIsWardDialogOpen] = useState(false);
  const [isBedDialogOpen, setIsBedDialogOpen] = useState(false);
  const [editingWard, setEditingWard] = useState(null);

  useEffect(() => {
    fetchWards();
    if (selectedWardId) {
      fetchBeds(selectedWardId);
    }
  }, [selectedWardId]);

  const fetchWards = async () => {
    try {
      const { data, error } = await supabase.from("wards").select("*");
      if (error) throw error;
      setWards(data);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const fetchBeds = async (wardId: string) => {
    try {
      const { data, error } = await supabase
        .from("beds")
        .select("*")
        .eq("ward_id", wardId);
      if (error) throw error;
      setBeds(data);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleAddWard = async () => {
    try {
      setIsSubmitting(true);
      const { data, error } = await supabase.from("wards").insert([newWard]);
      if (error) throw error;
      fetchWards();
      setNewWard({ name: "", description: "", capacity: 0 });
      setIsWardDialogOpen(false);
      toast({
        title: "Success",
        description: "Ward added successfully",
      });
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

  const handleAddBed = async () => {
    if (!newBed.ward_id) {
      toast({
        title: "Error",
        description: "Please select a ward",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      const { data, error } = await supabase
        .from("beds")
        .insert({
          ward_id: newBed.ward_id,
          bed_number: newBed.bed_number || `Bed ${Math.floor(Math.random() * 1000)}`, // Add required bed_number field
          status: newBed.status,
          notes: newBed.notes,
        });

      if (error) throw error;
      fetchBeds(newBed.ward_id);
      setNewBed({ ward_id: "", status: "available", notes: "", bed_number: "" });
      setIsBedDialogOpen(false);
      toast({
        title: "Success",
        description: "Bed added successfully",
      });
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

  const handleUpdateWard = async () => {
    if (!editingWard) return;

    try {
      setIsSubmitting(true);
      const { data, error } = await supabase
        .from("wards")
        .update({ 
          name: editingWard.name, 
          description: editingWard.description,
          capacity: editingWard.capacity 
        })
        .eq("id", editingWard.id);

      if (error) throw error;

      fetchWards();
      setEditingWard(null);
      setIsWardDialogOpen(false);

      toast({
        title: "Success",
        description: "Ward updated successfully",
      });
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

  const handleDeleteWard = async (wardId: string) => {
    try {
      setIsSubmitting(true);
      const { data, error } = await supabase.from("wards").delete().eq("id", wardId);
      if (error) throw error;
      fetchWards();
      setBeds([]);
      toast({
        title: "Success",
        description: "Ward deleted successfully",
      });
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

  const handleEditWard = (ward: any) => {
    setEditingWard({ ...ward });
    setIsWardDialogOpen(true);
  };

  return (
    <div>
      <div className="md:flex md:items-center md:justify-between">
        <div className="page-header">
          <h1 className="mb-4">Facility Management</h1>
          <p>Manage wards and beds within the facility.</p>
        </div>
        <Dialog open={isWardDialogOpen} onOpenChange={setIsWardDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              {editingWard ? "Edit Ward" : "Add Ward"}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingWard ? "Edit Ward" : "Add Ward"}</DialogTitle>
              <DialogDescription>
                {editingWard ? "Update ward details." : "Create a new ward."}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  type="text"
                  id="name"
                  value={editingWard ? editingWard.name : newWard.name}
                  onChange={(e) =>
                    editingWard
                      ? setEditingWard({ ...editingWard, name: e.target.value })
                      : setNewWard({ ...newWard, name: e.target.value })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="description" className="text-right">
                  Description
                </Label>
                <Input
                  type="text"
                  id="description"
                  value={editingWard ? editingWard.description : newWard.description}
                  onChange={(e) =>
                    editingWard
                      ? setEditingWard({ ...editingWard, description: e.target.value })
                      : setNewWard({ ...newWard, description: e.target.value })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="capacity" className="text-right">
                  Capacity
                </Label>
                <Input
                  type="number"
                  id="capacity"
                  value={editingWard ? editingWard.capacity : newWard.capacity}
                  onChange={(e) =>
                    editingWard
                      ? setEditingWard({ ...editingWard, capacity: parseInt(e.target.value) || 0 })
                      : setNewWard({ ...newWard, capacity: parseInt(e.target.value) || 0 })
                  }
                  className="col-span-3"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setIsWardDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="button" onClick={editingWard ? handleUpdateWard : handleAddWard} disabled={isSubmitting}>
                {isSubmitting ? "Submitting..." : editingWard ? "Update Ward" : "Add Ward"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mt-8">
        <h2>Wards</h2>
        <Table>
          <TableCaption>A list of wards in the facility.</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Capacity</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {wards.map((ward) => (
              <TableRow key={ward.id}>
                <TableCell className="font-medium">{ward.name}</TableCell>
                <TableCell>{ward.description}</TableCell>
                <TableCell>{ward.capacity}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => handleEditWard(ward)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteWard(ward.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-8">
        <h2>Beds</h2>
        <div className="mb-4">
          <Label htmlFor="wardSelect" className="mr-2">
            Select Ward:
          </Label>
          <Select onValueChange={(value) => setSelectedWardId(value)} value={selectedWardId}>
            <SelectTrigger>
              <SelectValue placeholder="Select a ward" />
            </SelectTrigger>
            <SelectContent>
              {wards.map((ward) => (
                <SelectItem key={ward.id} value={ward.id}>
                  {ward.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedWardId && (
            <Dialog open={isBedDialogOpen} onOpenChange={setIsBedDialogOpen}>
              <DialogTrigger asChild>
                <Button className="ml-4">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Bed
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Bed</DialogTitle>
                  <DialogDescription>Create a new bed in the selected ward.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="bed_number" className="text-right">
                      Bed Number
                    </Label>
                    <Input
                      id="bed_number"
                      value={newBed.bed_number}
                      onChange={(e) => setNewBed({ ...newBed, bed_number: e.target.value })}
                      className="col-span-3"
                      placeholder="e.g., Bed 101"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="status" className="text-right">
                      Status
                    </Label>
                    <Select onValueChange={(value) => setNewBed({ ...newBed, status: value })} defaultValue={newBed.status}>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="available">Available</SelectItem>
                        <SelectItem value="occupied">Occupied</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="notes" className="text-right">
                      Notes
                    </Label>
                    <Input
                      type="text"
                      id="notes"
                      value={newBed.notes}
                      onChange={(e) => setNewBed({ ...newBed, notes: e.target.value, ward_id: selectedWardId })}
                      className="col-span-3"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="secondary" onClick={() => setIsBedDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="button" onClick={handleAddBed} disabled={isSubmitting}>
                    {isSubmitting ? "Submitting..." : "Add Bed"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {selectedWardId && (
          <Table>
            <TableCaption>A list of beds in the selected ward.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">Bed Number</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {beds.map((bed) => (
                <TableRow key={bed.id}>
                  <TableCell className="font-medium">{bed.bed_number}</TableCell>
                  <TableCell>{bed.status}</TableCell>
                  <TableCell>{bed.notes}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
};

export default FacilityManagement;
