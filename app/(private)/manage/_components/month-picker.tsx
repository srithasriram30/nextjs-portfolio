"use client";

import { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const MONTH_PATTERN = /^(\d{4})-(\d{2})$/;
const EARLIEST = new Date(1970, 0, 1);

// "2022-03" -> Date for 1 Mar 2022 (local time), or undefined.
const parseMonth = (value: string | undefined) => {
  const match = value ? MONTH_PATTERN.exec(value) : null;
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, 1) : undefined;
};

const toMonthValue = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

type MonthPickerProps = {
  id?: string;
  // "YYYY-MM" or "".
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  // Months before this "YYYY-MM" are disabled.
  minMonth?: string;
  disabled?: boolean;
  invalid?: boolean;
  placeholder?: string;
};

// shadcn date picker (Popover + Calendar) that keeps only the month and year.
export function MonthPicker({
  id,
  value,
  onChange,
  onBlur,
  minMonth,
  disabled,
  invalid,
  placeholder = "Pick a month",
}: MonthPickerProps) {
  const [open, setOpen] = useState(false);
  const selected = parseMonth(value);
  const min = parseMonth(minMonth);
  const today = new Date();

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) onBlur?.();
      }}
    >
      <PopoverTrigger
        render={
          <Button
            id={id}
            variant="outline"
            disabled={disabled}
            aria-invalid={invalid}
            className={cn("w-full justify-start font-normal", !selected && "text-muted-foreground")}
          />
        }
      >
        <CalendarIcon />
        {selected ? format(selected, "MMM yyyy") : placeholder}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          captionLayout="dropdown"
          selected={selected}
          defaultMonth={selected ?? min ?? today}
          startMonth={EARLIEST}
          endMonth={today}
          disabled={[{ after: today }, ...(min ? [{ before: min }] : [])]}
          onSelect={(date) => {
            if (!date) return;
            onChange(toMonthValue(date));
            setOpen(false);
            onBlur?.();
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
