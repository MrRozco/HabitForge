// TypeScript// Aesthetic: sleek, calm, peaceful, welcoming – soft neutrals, generous whitespace, gentle transitions
"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { createHabit, updateHabit } from "@/app/actions/habit-actions";
import type { Habit } from "@/types/habit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { NaturalLanguageInput } from "@/components/habits/natural-language-input";

const frequencyOptions = [
  { value: "daily", label: "Daily" },
  { value: "weekly:3", label: "3 times per week" },
  { value: "weekly:5", label: "5 times per week" },
  { value: "custom", label: "Custom schedule" },
];

const dayOptions = [
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
  { value: 0, label: "Sun" },
];

const habitSchema = z.object({
  name: z.string().min(1, "Please add a habit name."),
  description: z.string().optional(),
  frequency: z.string().min(1, "Choose a frequency."),
  target_days: z.array(z.number().int().min(0).max(6)).optional(),
  reminder_time: z.string().optional(),
});

interface HabitFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialHabit?: Habit | null;
  onSaved: (habit: Habit) => void;
}

export function HabitFormDialog({
  open,
  onOpenChange,
  initialHabit,
  onSaved,
}: HabitFormDialogProps) {
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [frequency, setFrequency] = useState("daily");
  const [targetDays, setTargetDays] = useState<number[]>([]);
  const [reminderTime, setReminderTime] = useState("");

  useEffect(() => {
    if (!open) return;

    setName(initialHabit?.name ?? "");
    setDescription(initialHabit?.description ?? "");
    setFrequency(initialHabit?.frequency ?? "daily");
    setTargetDays(initialHabit?.target_days ?? []);
    setReminderTime(initialHabit?.reminder_time?.slice(0, 5) ?? "");
  }, [open, initialHabit]);

  const isCustom = useMemo(() => frequency === "custom", [frequency]);

  function toggleDay(day: number) {
    setTargetDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  }

  function handleSubmit() {
    const payload = {
      name: name.trim(),
      description: description.trim() ? description.trim() : undefined,
      frequency,
      target_days: isCustom ? targetDays : undefined,
      reminder_time: reminderTime || undefined,
    };

    const parsed = habitSchema.safeParse(payload);

    if (!parsed.success) {
      toast(parsed.error.issues[0]?.message ?? "Please review the form.");
      return;
    }

    startTransition(async () => {
      const action = initialHabit
        ? updateHabit({ id: initialHabit.id, ...parsed.data })
        : createHabit(parsed.data);

      const result = await action;

      if (!result.success || !result.habit) {
        toast(result.message ?? "Something went wrong.");
        return;
      }

      toast(result.message ?? "Saved.");
      onSaved(result.habit);
      onOpenChange(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border-border/70 bg-card">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            {initialHabit ? "Edit habit" : "Create a new habit"}
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-5">
          {!initialHabit ? (
            <NaturalLanguageInput
              onParsed={(payload) => {
                setName(payload.name ?? "");
                setDescription(payload.description ?? "");
                setFrequency(payload.frequency ?? "daily");
                setTargetDays(payload.target_days ?? []);
                setReminderTime(payload.reminder_time?.slice(0, 5) ?? "");
              }}
            />
          ) : null}
          <div className="space-y-2">
            <Label htmlFor="habit-name">Habit name</Label>
            <Input
              id="habit-name"
              placeholder="Morning walk"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="habit-description">Description</Label>
            <Input
              id="habit-description"
              placeholder="A gentle 20-minute reset"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Frequency</Label>
            <Select value={frequency} onValueChange={setFrequency}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a cadence" />
              </SelectTrigger>
              <SelectContent>
                {frequencyOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Preferred days</Label>
            <div className="flex flex-wrap gap-2">
              {dayOptions.map((day) => {
                const isActive = targetDays.includes(day.value);
                return (
                  <Button
                    key={day.value}
                    type="button"
                    variant={isActive ? "default" : "ghost"}
                    className="rounded-full px-4"
                    onClick={() => toggleDay(day.value)}
                  >
                    {day.label}
                  </Button>
                );
              })}
            </div>
            {isCustom ? (
              <p className="text-xs text-muted-foreground">
                Custom days will be used for this habit.
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Optional. Set a gentle cadence when you need it.
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="habit-reminder">Reminder time</Label>
            <Input
              id="habit-reminder"
              type="time"
              value={reminderTime}
              onChange={(event) => setReminderTime(event.target.value)}
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button
              variant="ghost"
              type="button"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="button" disabled={isPending} onClick={handleSubmit}>
              {initialHabit ? "Save changes" : "Create habit"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
