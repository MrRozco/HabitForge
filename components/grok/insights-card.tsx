// TypeScript// Aesthetic: sleek, calm, peaceful, welcoming – soft neutrals, generous whitespace, gentle transitions
"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import { getWeeklyInsights } from "@/app/actions/grok-actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function InsightsCard() {
  const [isPending, startTransition] = useTransition();
  const [insights, setInsights] = useState<
    | {
        title: string;
        summary: string;
        suggestions: string[];
      }
    | null
  >(null);

  function handleGenerate() {
    startTransition(async () => {
      const result = await getWeeklyInsights();
      if (!result.success || !result.data) {
        toast(result.message ?? "Unable to generate insights.");
        return;
      }
      setInsights(result.data);
      toast("Weekly insights are ready.");
    });
  }

  return (
    <Card>
      <CardHeader className="space-y-2">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Sparkles className="h-4 w-4" />
          <span className="text-xs uppercase tracking-[0.3em]">Grok</span>
        </div>
        <CardTitle>Weekly insights</CardTitle>
        <CardDescription>
          Gentle reflections on the habits you have been nurturing.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm text-muted-foreground">
        {insights ? (
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-foreground">
              {insights.title}
            </h3>
            <p>{insights.summary}</p>
            <ul className="list-disc space-y-1 pl-4">
              {insights.suggestions.map((suggestion) => (
                <li key={suggestion}>{suggestion}</li>
              ))}
            </ul>
          </div>
        ) : (
          <p>
            Ask Grok for a calm weekly reflection when you are ready.
          </p>
        )}
        <Button
          onClick={handleGenerate}
          disabled={isPending}
          className="w-fit"
        >
          {isPending ? "Generating..." : "Generate insights"}
        </Button>
      </CardContent>
    </Card>
  );
}
