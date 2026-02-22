// TypeScript// Aesthetic: sleek, calm, peaceful, welcoming – soft neutrals, generous whitespace, gentle transitions
import { getHabits } from "@/lib/queries/habits";
import { getCompletions } from "@/lib/queries/completions";
import { RealtimeHabitDashboard } from "@/components/habits/realtime-habit-dashboard";

export async function HabitListSection() {
  const habits = await getHabits();
  const completions = await getCompletions();
  return (
    <RealtimeHabitDashboard
      initialHabits={habits}
      initialCompletions={completions}
    />
  );
}
