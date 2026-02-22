// TypeScript// Aesthetic: sleek, calm, peaceful, welcoming – soft neutrals, generous whitespace, gentle transitions
// TypeScript// Aesthetic: sleek, calm, peaceful, welcoming – soft neutrals, generous whitespace, gentle transitions
"use client";

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { calculateStreak, isCompletedToday } from "@/lib/streaks";
import { useHabits } from "@/hooks/use-habits";
import { useCompletions } from "@/hooks/use-completions";
import type { Habit } from "@/types/habit";
import type { Completion } from "@/types/completion";
import { HabitList, type HabitProgress } from "@/components/habits/habit-list";
import { CompletionCalendar } from "@/components/habits/completion-calendar";
import { InsightsCard } from "@/components/grok/insights-card";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface RealtimeHabitDashboardProps {
  initialHabits: Habit[];
  initialCompletions: Completion[];
}

export function RealtimeHabitDashboard({
  initialHabits,
  initialCompletions,
}: RealtimeHabitDashboardProps) {
  const { habits } = useHabits({ initialHabits });
  const { completions } = useCompletions({ initialCompletions });
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  const habitProgress = useMemo(() => {
    const completionMap = new Map<string, string[]>();

    completions.forEach((completion) => {
      const existing = completionMap.get(completion.habit_id) ?? [];
      completionMap.set(completion.habit_id, [
        ...existing,
        completion.completed_at,
      ]);
    });

    return habits.map((habit) => {
      const dates = completionMap.get(habit.id) ?? [];
      const streak = calculateStreak(dates);
      const completedToday = isCompletedToday(dates, new Date());
      return {
        ...habit,
        completions: dates,
        streak,
        completedToday,
      } satisfies HabitProgress;
    });
  }, [habits, completions]);

  const calendarDates = useMemo(() => {
    return Array.from(
      new Set(completions.map((completion) => completion.completed_at)),
    );
  }, [completions]);

  const selectedKey = useMemo(() => {
    return format(selectedDate ?? new Date(), "yyyy-MM-dd");
  }, [selectedDate]);

  const habitsForDay = useMemo(() => {
    const habitMap = new Map(habits.map((habit) => [habit.id, habit.name]));
    return completions
      .filter((completion) => completion.completed_at === selectedKey)
      .map((completion) => habitMap.get(completion.habit_id))
      .filter((name): name is string => Boolean(name));
  }, [completions, habits, selectedKey]);

  return (
    <div className="flex flex-col gap-8">
      <HabitList initialHabits={habitProgress} />
      <InsightsCard />
      <section className="grid gap-4 lg:grid-cols-2">
        <Card className="h-full">
          <CardHeader>
            <CardTitle>Quiet rhythm</CardTitle>
            <CardDescription>
              A calm view of the habits you completed on the selected day.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {habitsForDay.length > 0 ? (
              <ul className="space-y-2">
                {habitsForDay.map((habitName) => (
                  <li key={habitName} className="rounded-lg bg-secondary/70 px-3 py-2">
                    {habitName}
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                No completions on this day yet. Choose another date or mark a
                check-in.
              </p>
            )}
          </CardContent>
        </Card>
        <div className="w-full">
          <CompletionCalendar
            completedDates={calendarDates}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />
        </div>
      </section>
    </div>
  );
}
