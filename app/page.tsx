// TypeScript// Aesthetic: sleek, calm, peaceful, welcoming – soft neutrals, generous whitespace, gentle transitions
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Home() {
  return (
    <div className="flex flex-col gap-16">
      <section className="rounded-3xl border border-border/60 bg-gradient-to-br from-background via-background to-secondary/40 px-8 py-12 shadow-[0_16px_40px_rgba(15,23,42,0.06)] sm:px-12">
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
          HabitForge
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          A calm space to build habits that last.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-muted-foreground">
          Create habits with structure or simple language. Track daily progress,
          watch your streaks grow, and receive gentle weekly insights crafted by
          Grok.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild className="px-6">
            <Link href="/dashboard">Enter your dashboard</Link>
          </Button>
          <Button variant="ghost" asChild className="px-6">
            <Link href="#how-it-works">How it works</Link>
          </Button>
        </div>
      </section>

      <section id="how-it-works" className="grid gap-6 md:grid-cols-3">
        <Card className="transition-transform duration-200 ease-out hover:scale-[1.01]">
          <CardHeader>
            <CardTitle>Gentle habit creation</CardTitle>
            <CardDescription>
              Structured forms and natural language flow side by side.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Describe your intention, set a calm cadence, and let HabitForge
            organize the details.
          </CardContent>
        </Card>
        <Card className="transition-transform duration-200 ease-out hover:scale-[1.01]">
          <CardHeader>
            <CardTitle>Daily rhythm</CardTitle>
            <CardDescription>
              Track completions, streaks, and quiet progress.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            A serene dashboard keeps your focus on consistency without the
            noise.
          </CardContent>
        </Card>
        <Card className="transition-transform duration-200 ease-out hover:scale-[1.01]">
          <CardHeader>
            <CardTitle>Mindful insights</CardTitle>
            <CardDescription>
              Weekly reflections crafted in a supportive voice.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Grok highlights patterns, celebrates wins, and offers gentle
            next steps.
          </CardContent>
        </Card>
      </section>

      <section className="rounded-3xl border border-border/60 bg-card px-8 py-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Begin your peaceful habit journey today.
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Sign in, add your first habit, and let calm momentum build.
            </p>
          </div>
          <Button variant="outline" asChild className="px-6">
            <Link href="/dashboard">Create your first habit</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
