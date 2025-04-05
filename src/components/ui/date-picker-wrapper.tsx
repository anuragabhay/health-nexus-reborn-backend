
import React from 'react';
import { DatePicker, DatePickerProps } from "@/components/ui/date-picker";

/**
 * This is a wrapper component for DatePicker to use in pages where Calendar component 
 * has TypeScript errors with mode and onSelect props.
 * It properly types and handles the date selection logic.
 */
export function DatePickerWrapper({
  date,
  setDate,
  className,
  placeholder,
  disabled,
}: DatePickerProps) {
  const handleDateChange = React.useCallback(
    (newDate?: Date) => {
      if (setDate) {
        setDate(newDate);
      }
    },
    [setDate]
  );
  
  return (
    <DatePicker
      date={date}
      setDate={handleDateChange}
      className={className}
      placeholder={placeholder}
      disabled={disabled}
    />
  );
}
