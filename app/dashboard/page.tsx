// TypeScript// Aesthetic: sleek, calm, peaceful, welcoming – soft neutrals, generous whitespace, gentle transitions
import { Suspense } from "react";
import { HabitListSection } from "@/app/dashboard/habit-list-section";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      <section className="rounded-3xl border border-border/60 bg-gradient-to-br from-background via-background to-secondary/40 px-6 py-8 sm:px-8 sm:py-10">
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
          Dashboard
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">
          Your calm habit space
        </h1>
        <p className="mt-3 max-w-2xl text-base text-muted-foreground">
          Begin your peaceful habit journey today. Your habits, streaks, and
          reflections will live here in a gentle, focused view.
        </p>
      </section>

      <Suspense
        fallback={
          <Card>
            <CardHeader>
              <CardTitle>Gathering your habits</CardTitle>
              <CardDescription>
                A calm overview is on its way.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Preparing your dashboard.
            </CardContent>
          </Card>
        }
      >
        <HabitListSection />
      </Suspense>
    </div>
  );
}
