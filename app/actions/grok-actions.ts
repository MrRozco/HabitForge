"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { Habit } from "@/types/habit";
import type { Completion } from "@/types/completion";

const habitParseSchema = z.object({
  name: z.string(),
  description: z.string().optional().nullable(),
  frequency: z.string().optional().nullable(),
  target_days: z.array(z.number()).optional().nullable(),
  reminder_time: z.string().optional().nullable(),
});

const insightsSchema = z.object({
  title: z.string(),
  summary: z.string(),
  suggestions: z.array(z.string()),
});

async function callGrok<T>(prompt: string, schema: z.ZodSchema<T>) {
  const apiKey = process.env.XAI_API_KEY;
  if (!apiKey) {
    return { success: false, message: "Missing Grok API key." } as const;
  }

  const model = process.env.XAI_MODEL ?? "grok-2-latest";
  const response = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      messages: [
        {
          role: "system",
          content:
            "You are a calm, supportive assistant that outputs JSON only.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    let errorMessage = "Grok request failed.";
    const raw = await response.text();
    try {
      const errorBody = JSON.parse(raw) as {
        error?: { message?: string };
        message?: string;
      };
      errorMessage =
        errorBody.error?.message || errorBody.message || errorMessage;
    } catch {
      if (raw) {
        errorMessage = raw;
      }
    }
    return {
      success: false,
      message: `${errorMessage} (status ${response.status})`,
    } as const;
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const content = data.choices?.[0]?.message?.content ?? "";

  try {
    const parsed = schema.parse(JSON.parse(content));
    return { success: true, data: parsed } as const;
  } catch {
    // Fallback: extract JSON block from mixed text responses.
    const jsonStart = content.indexOf("{");
    const jsonEnd = content.lastIndexOf("}");
    if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
      try {
        const sliced = content.slice(jsonStart, jsonEnd + 1);
        const parsed = schema.parse(JSON.parse(sliced));
        return { success: true, data: parsed } as const;
      } catch {
        // fallthrough
      }
    }
    return { success: false, message: "Unable to parse Grok response." } as const;
  }
}

/**
 * Parse natural language into structured habit fields.
 */
export async function parseHabitInput(text: string) {
  const prompt = `Extract structured habit fields from the following text. Respond ONLY with a valid JSON object (no markdown). Required key: name. Optional keys: description, frequency, target_days, reminder_time.\n\nText: "${text}"`;
  const lower = text.toLowerCase();
  const weekdayMap: Record<string, number> = {
    monday: 1,
    mon: 1,
    tuesday: 2,
    tue: 2,
    wednesday: 3,
    wed: 3,
    thursday: 4,
    thu: 4,
    friday: 5,
    fri: 5,
    saturday: 6,
    sat: 6,
    sunday: 0,
    sun: 0,
  };

  const detectedDays = Object.keys(weekdayMap)
    .filter((day) => lower.includes(day))
    .map((day) => weekdayMap[day]);

  const inferredFrequency = detectedDays.length
    ? "custom"
    : lower.includes("every day") || lower.includes("daily") || lower.includes("everyday")
      ? "daily"
      : lower.includes("week")
        ? "weekly:3"
        : "daily";

  const inferredReminder = lower.includes("morning")
    ? "07:30"
    : lower.includes("evening") || lower.includes("night")
      ? "20:00"
      : null;

  const fallback = {
    name: text.split(".")[0]?.trim() || text,
    description: text,
    frequency: inferredFrequency,
    target_days: detectedDays.length ? detectedDays : null,
    reminder_time: inferredReminder,
  };

  const result = await callGrok(prompt, habitParseSchema);

  if (!result.success || !result.data) {
    return { success: true, data: fallback } as const;
  }

  return {
    success: true,
    data: {
      name: result.data.name || fallback.name,
      description: result.data.description ?? fallback.description,
      frequency:
        result.data.frequency && result.data.frequency.trim()
          ? result.data.frequency
          : fallback.frequency,
      target_days:
        result.data.target_days && result.data.target_days.length > 0
          ? result.data.target_days
          : fallback.target_days,
      reminder_time: result.data.reminder_time ?? fallback.reminder_time,
    },
  } as const;
}

/**
 * Generate weekly insights for the current user.
 */
export async function getWeeklyInsights() {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    return { success: false, message: "Please sign in." } as const;
  }

  const { data: habits } = await supabase
    .from("habits")
    .select("id, name, description, frequency, target_days, reminder_time");
  const { data: completions } = await supabase
    .from("completions")
    .select("habit_id, completed_at");

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 60);

  const trimmedCompletions = (completions ?? []).filter((completion) => {
    const parsed = new Date(completion.completed_at);
    return !Number.isNaN(parsed.getTime()) && parsed >= cutoff;
  });

  const trimmedHabits = (habits ?? []).slice(0, 25);

  const prompt = `You are a calm weekly coach. Given habits and completions, return JSON with: title, summary, suggestions (array). Provide supportive, gentle language.\n\nHabits: ${JSON.stringify(
    trimmedHabits,
  )}\n\nCompletions (last 60 days): ${JSON.stringify(trimmedCompletions)}`;

  return callGrok(prompt, insightsSchema);
}
