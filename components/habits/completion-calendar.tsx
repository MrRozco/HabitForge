// TypeScript// Aesthetic: sleek, calm, peaceful, welcoming – soft neutrals, generous whitespace, gentle transitions
"use client";

import { useMemo } from "react";
import { parseISO } from "date-fns";
import { Calendar } from "@/components/ui/calendar";

interface CompletionCalendarProps {
  completedDates: string[];
  selectedDate?: Date;
  onSelectDate?: (date?: Date) => void;
}

export function CompletionCalendar({
  completedDates,
  selectedDate,
  onSelectDate,
}: CompletionCalendarProps) {
  const completed = useMemo(
    () => completedDates.map((date) => parseISO(date)),
    [completedDates],
  );

  return (
    <div className="w-full rounded-2xl border border-border/70 bg-card p-4 shadow-[0_12px_32px_rgba(15,23,42,0.05)]">
      <Calendar
        mode="single"
        selected={selectedDate}
        onSelect={onSelectDate}
        modifiers={{ completed }}
        modifiersClassNames={{
          completed: "bg-primary/70 text-primary-foreground",
        }}
        className="bg-transparent"
      />
      <p className="mt-3 text-xs text-muted-foreground">
        Soft highlights mark days you completed at least one habit.
      </p>
    </div>
  );
}
