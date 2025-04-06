
import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { PenLine, Trash2 } from 'lucide-react';
import { HealthData } from './types';

interface HealthDataListProps {
  healthData: HealthData[];
  isLoading: boolean;
  onEdit: (record: HealthData) => void;
  onDelete: (id: string) => void;
}

export const HealthDataList = ({ healthData, isLoading, onEdit, onDelete }: HealthDataListProps) => {
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDelete = () => {
    if (deleteId) {
      onDelete(deleteId);
      setDeleteId(null);
    }
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Patient</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Blood Pressure</TableHead>
            <TableHead>Heart Rate</TableHead>
            <TableHead>Weight</TableHead>
            <TableHead>BMI</TableHead>
            <TableHead>Blood Sugar</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={8} className="text-center py-10">Loading...</TableCell>
            </TableRow>
          ) : healthData.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="text-center py-10">No health records found. Add your first record!</TableCell>
            </TableRow>
          ) : (
            healthData.map((record) => (
              <TableRow key={record.id}>
                <TableCell className="font-medium">{record.patient_name || 'Unknown'}</TableCell>
                <TableCell>{new Date(record.created_at).toLocaleDateString('en-IN')}</TableCell>
                <TableCell>
                  {record.blood_pressure_systolic && record.blood_pressure_diastolic 
                    ? `${record.blood_pressure_systolic}/${record.blood_pressure_diastolic} mmHg` 
                    : 'N/A'}
                </TableCell>
                <TableCell>{record.heart_rate ? `${record.heart_rate} bpm` : 'N/A'}</TableCell>
                <TableCell>{record.weight ? `${record.weight} kg` : 'N/A'}</TableCell>
                <TableCell>{record.bmi || 'N/A'}</TableCell>
                <TableCell>{record.blood_sugar ? `${record.blood_sugar} mg/dl` : 'N/A'}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" onClick={() => onEdit(record)}>
                      <PenLine className="h-4 w-4" />
                    </Button>
                    
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => setDeleteId(record.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the health record.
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
  );
};
