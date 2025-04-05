
import React from 'react';
import { DatePicker } from "@/components/ui/date-picker";
import { cn } from "@/lib/utils";

/**
 * This is a wrapper component for DatePicker to use in pages where Calendar component 
 * has TypeScript errors with mode and onSelect props.
 * It properly types and handles the date selection logic.
 */
export interface DatePickerWrapperProps {
  date: Date | undefined;
  setDate: (date: Date | undefined) => void;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
}

export function DatePickerWrapper({
  date,
  setDate,
  className,
  placeholder,
  disabled,
}: DatePickerWrapperProps) {
  const handleDateChange = React.useCallback(
    (newDate?: Date) => {
      setDate(newDate);
    },
    [setDate]
  );
  
  return (
    <DatePicker
      date={date}
      setDate={handleDateChange}
      className={cn("w-full", className)}
      placeholder={placeholder || "Select date"}
      disabled={disabled}
    />
  );
}
