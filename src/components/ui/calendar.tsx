
"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker, DropdownProps } from "react-day-picker"
import { format } from "date-fns"

import { cn } from "@/lib/utils"
import { buttonVariant, type ButtonProps } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export type CalendarProps = React.ComponentProps<typeof DayPlaceholder>

type DayPlaceholderProps = React.ComponentProps<"div"> & {}

const DayPlaceholder = ({
  className,
  ...props
}: DayPlaceholderProps) => (
  <div className={cn("flex h-8 w-8 items-center justify-center", className)} {...props} />
)
DayPlaceholder.displayName = "DayPlaceholder"

type CalendarHeaderProps = {
  className?: string
} & React.ComponentPropsWithoutRef<typeof DayPicker.Caption>

function CalendarHeader({
  className,
  ...props
}: CalendarHeaderProps) {
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ] as const

  return (
    <div className={cn("flex items-center justify-center pt-1", className)}>
      <DayPicker.Caption {...props} />
    </div>
  )
}

type CalendarNavigationProps = React.ComponentPropsWithoutRef<typeof DayPicker.Nav>

function CalendarNavigation({
  className,
  ...props
}: CalendarNavigationProps) {
  return (
    <DayPicker.Nav
      {...props}
      className={cn("flex items, space-x-1", className)}
    />
  )
}

function CalendarIconButton({
  className,
  variant = "ghost",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        buttonVariant({
          variant,
          size: "icon",
        }),
        className
      )}
      {...props}
    />
  )
}

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3 pointer-events-auto", className)}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-4",
        caption_start: "missing", // This is a hack to fix the type error
        caption_between: "flex w-full items-center justify-center pt-2 relative items-center",
        nav_button_previous:
          "absolute left-1 h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
        nav_button_next:
          "absolute right-1 h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
        table: "w-full border-collapse space-y-1",
        head_row: "flex",
        head_cell:
          "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
        row: "flex w-full mt-2",
        cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
        day: cn(
          buttonVariant({ variant: "ghost" }),
          "h-9 w-9 p-0 font-normal aria-selected:opacity-100"
        ),
        day_selected:
          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
        day_today: "bg-accent text-accent-foreground",
        day_outside: "text-muted-foreground opacity-50",
        day_disabled: "text-muted-foreground opacity-50",
        day_range_middle:
          "aria-selected:bg-accent aria-selected:text-accent-foreground",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        Dropdown: ({ children, ...props }: React.ComponentProps<typeof SelectPrimitive.Root> & DropdownProps) => (
          <Select {...props as any}>
            <SelectTrigger className="h-7 bg-transparent px-2 font-medium">
              <SelectValue placeholder="Select">{children}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {React.Children.map(children as React.ReactElement, (child) => (
                <SelectItem key={child.props.value} value={child.props.value?.toString() || ""}>
                  {child.props.children}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ),
        IconLeft: ({ ...props }) => <ChevronLeft className="h-4 w-4" />,
        IconRight: ({ ...props }) => <ChevronRight className="h-4 w-4" />,
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

import { SelectContent as SelectPrimitive } from "@radix-ui/react-select"

export { Calendar, CalendarIconButton as IconButton }
