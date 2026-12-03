"use client";

import { useState } from "react";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const YEAR_PATTERN = /^\d{4}$/;
const EARLIEST_YEAR = 1970;
const PAGE_SIZE = 12;

const parseYear = (value: string | undefined) =>
  value && YEAR_PATTERN.test(value) ? Number(value) : undefined;

// First year of the 12-year page that contains `year` (2019 -> 2016).
const pageStartFor = (year: number) => year - (year % PAGE_SIZE);

type YearPickerProps = {
  id?: string;
  // "YYYY" or "".
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  // Years before this "YYYY" are disabled.
  minYear?: string;
  disabled?: boolean;
  invalid?: boolean;
  placeholder?: string;
};

// Date-picker style (Popover + outline Button) that only picks a year.
export function YearPicker({
  id,
  value,
  onChange,
  onBlur,
  minYear,
  disabled,
  invalid,
  placeholder = "Pick a year",
}: YearPickerProps) {
  const currentYear = new Date().getFullYear();
  const selected = parseYear(value);
  const min = Math.max(parseYear(minYear) ?? EARLIEST_YEAR, EARLIEST_YEAR);

  const [open, setOpen] = useState(false);
  const [pageStart, setPageStart] = useState(() => pageStartFor(selected ?? currentYear));

  const years = Array.from({ length: PAGE_SIZE }, (_, i) => pageStart + i);
  const pageEnd = pageStart + PAGE_SIZE - 1;

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        // Start on the page of the selected year, else the min year, else this year.
        if (next) setPageStart(pageStartFor(selected ?? parseYear(minYear) ?? currentYear));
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
        {selected ?? placeholder}
      </PopoverTrigger>
      <PopoverContent className="w-64" align="start">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Previous years"
            disabled={pageStart <= EARLIEST_YEAR}
            onClick={() => setPageStart((start) => start - PAGE_SIZE)}
          >
            <ChevronLeftIcon />
          </Button>
          <span className="text-sm font-medium">
            {pageStart} – {pageEnd}
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Next years"
            disabled={pageEnd >= currentYear}
            onClick={() => setPageStart((start) => start + PAGE_SIZE)}
          >
            <ChevronRightIcon />
          </Button>
        </div>
        <div className="grid grid-cols-4 gap-1">
          {years.map((year) => {
            const isSelected = year === selected;
            return (
              <Button
                key={year}
                variant={isSelected ? "default" : "ghost"}
                size="sm"
                aria-pressed={isSelected}
                disabled={year < min || year > currentYear}
                onClick={() => {
                  onChange(String(year));
                  setOpen(false);
                  onBlur?.();
                }}
              >
                {year}
              </Button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
