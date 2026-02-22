// TypeScript// Aesthetic: sleek, calm, peaceful, welcoming – soft neutrals, generous whitespace, gentle transitions
import { getCompletions } from "@/lib/queries/completions";
import { CompletionCalendar } from "@/components/habits/completion-calendar";

export async function CompletionCalendarSection() {
  const completions = await getCompletions();
  const completedDates = Array.from(
    new Set(completions.map((completion) => completion.completed_at)),
  );

  return <CompletionCalendar completedDates={completedDates} />;
}
