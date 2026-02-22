// TypeScript// Aesthetic: sleek, calm, peaceful, welcoming – soft neutrals, generous whitespace, gentle transitions
"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { parseHabitInput } from "@/app/actions/grok-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface NaturalLanguageInputProps {
  onParsed: (payload: {
    name: string;
    description?: string | null;
    frequency: string;
    target_days?: number[] | null;
    reminder_time?: string | null;
  }) => void;
}

export function NaturalLanguageInput({ onParsed }: NaturalLanguageInputProps) {
  const [text, setText] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleParse() {
    if (!text.trim()) {
      toast("Please enter a habit description.");
      return;
    }

    startTransition(async () => {
      const result = await parseHabitInput(text.trim());
      if (!result.success || !result.data) {
        toast(result.message ?? "Unable to parse habit.");
        return;
      }
      onParsed(result.data);
      toast("Habit draft is ready.");
    });
  }

  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4">
      <p className="text-sm text-muted-foreground">
        Describe a habit in your own words. Grok will shape it into a calm draft.
      </p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Walk for 30 minutes every evening"
          className="flex-1"
        />
        <Button onClick={handleParse} disabled={isPending} className="w-fit">
          {isPending ? "Parsing..." : "Parse with Grok"}
        </Button>
      </div>
    </div>
  );
}
