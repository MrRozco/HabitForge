// TypeScript// Aesthetic: sleek, calm, peaceful, welcoming – soft neutrals, generous whitespace, gentle transitions
"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { CheckCircle2, PencilLine, Trash2 } from "lucide-react";
import type { Habit } from "@/types/habit";
import { deleteHabit } from "@/app/actions/habit-actions";
import { markCompleted, removeCompletion } from "@/app/actions/completion-actions";
import { calculateStreak } from "@/lib/streaks";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { HabitFormDialog } from "@/components/habits/habit-form-dialog";

export interface HabitProgress extends Habit {
  completions: string[];
  streak: number;
  completedToday: boolean;
}

interface HabitListProps {
  initialHabits: HabitProgress[];
}

export function HabitList({ initialHabits }: HabitListProps) {
  const todayKey = format(new Date(), "yyyy-MM-dd");
  const normalizedHabits = useMemo(() => {
    return initialHabits.map((habit) => {
      const completions = habit.completions ?? [];
      return {
        ...habit,
        completions,
        streak: habit.streak ?? calculateStreak(completions),
        completedToday: habit.completedToday ?? completions.includes(todayKey),
      };
    });
  }, [initialHabits, todayKey]);

  const [habits, setHabits] = useState<HabitProgress[]>(normalizedHabits);
  const [isPending, startTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeHabit, setActiveHabit] = useState<Habit | null>(null);

  const emptyState = useMemo(() => habits.length === 0, [habits.length]);

  useEffect(() => {
    setHabits(normalizedHabits);
  }, [normalizedHabits]);

  function handleSaved(updatedHabit: Habit) {
    setHabits((prev) => {
      const existing = prev.find((habit) => habit.id === updatedHabit.id);
      if (existing) {
        return prev.map((habit) =>
          habit.id === updatedHabit.id
            ? {
                ...habit,
                ...updatedHabit,
              }
            : habit,
        );
      }
      return [
        {
          ...updatedHabit,
          completions: [],
          streak: 0,
          completedToday: false,
        },
        ...prev,
      ];
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      const result = await deleteHabit(id);
      if (!result.success) {
        toast(result.message ?? "Unable to delete habit.");
        return;
      }
      setHabits((prev) => prev.filter((habit) => habit.id !== id));
      toast(result.message ?? "Habit deleted.");
    });
  }

  function handleCheckIn(habitId: string) {
    startTransition(async () => {
      const result = await markCompleted({
        habit_id: habitId,
        completed_at: todayKey,
      });

      if (!result.success) {
        toast(result.message ?? "Unable to save check-in.");
        return;
      }

      setHabits((prev) =>
        prev.map((habit) => {
          if (habit.id !== habitId) return habit;
          const existingDates = habit.completions ?? [];
          const updatedDates = existingDates.includes(todayKey)
            ? existingDates
            : [todayKey, ...existingDates];
          return {
            ...habit,
            completions: updatedDates,
            completedToday: true,
            streak: calculateStreak(updatedDates),
          };
        }),
      );

      toast(result.message ?? "Check-in saved.");
    });
  }

  function handleUndo(habitId: string) {
    startTransition(async () => {
      const result = await removeCompletion({
        habit_id: habitId,
        completed_at: todayKey,
      });

      if (!result.success) {
        toast(result.message ?? "Unable to update check-in.");
        return;
      }

      setHabits((prev) =>
        prev.map((habit) => {
          if (habit.id !== habitId) return habit;
          const updatedDates = (habit.completions ?? []).filter(
            (date) => date !== todayKey,
          );
          return {
            ...habit,
            completions: updatedDates,
            completedToday: false,
            streak: calculateStreak(updatedDates),
          };
        }),
      );

      toast(result.message ?? "Check-in removed.");
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Your habits</h2>
          <p className="text-sm text-muted-foreground">
            A gentle overview of the habits you are shaping.
          </p>
        </div>
        <Button
          onClick={() => {
            setActiveHabit(null);
            setDialogOpen(true);
          }}
          className="w-full sm:w-auto"
        >
          New habit
        </Button>
      </div>

      {emptyState ? (
        <Card>
          <CardHeader>
            <CardTitle>Begin your peaceful habit journey today</CardTitle>
            <CardDescription>
              Add a first habit to see daily check-ins and calm progress cues.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Start with something small. The rest can follow.
          </CardContent>
        </Card>
      ) : (
        <section className="grid gap-4 lg:grid-cols-2">
          {habits.map((habit) => (
            <Card key={habit.id}>
              <CardHeader className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle>{habit.name}</CardTitle>
                    <CardDescription>
                      {habit.description ?? "A gentle habit in motion."}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-9 w-9"
                      onClick={() => {
                        setActiveHabit(habit);
                        setDialogOpen(true);
                      }}
                    >
                      <PencilLine className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-9 w-9"
                      disabled={isPending}
                      onClick={() => handleDelete(habit.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 text-sm text-muted-foreground">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-secondary px-3 py-1 text-xs text-foreground/80">
                    Frequency: {habit.frequency}
                  </span>
                  {habit.reminder_time ? (
                    <span className="rounded-full bg-secondary px-3 py-1 text-xs text-foreground/80">
                      Reminder: {habit.reminder_time.slice(0, 5)}
                    </span>
                  ) : null}
                  <span className="rounded-full bg-secondary px-3 py-1 text-xs text-foreground/80">
                    Streak: {habit.streak} day{habit.streak === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    className="gap-2"
                    disabled={habit.completedToday || isPending}
                    onClick={() => handleCheckIn(habit.id)}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {habit.completedToday ? "Completed today" : "Check in today"}
                  </Button>
                  {habit.completedToday ? (
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={isPending}
                      onClick={() => handleUndo(habit.id)}
                    >
                      Undo
                    </Button>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </section>
      )}

      <HabitFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialHabit={activeHabit}
        onSaved={handleSaved}
      />
    </div>
  );
}
