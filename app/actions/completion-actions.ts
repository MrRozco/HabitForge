"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { Completion } from "@/types/completion";

const completionSchema = z.object({
  habit_id: z.string().uuid("Invalid habit id."),
  completed_at: z.string().min(1, "Completion date is required."),
});

/**
 * Marks a habit completed for a given date.
 */
export async function markCompleted(payload: z.infer<typeof completionSchema>) {
  const parsed = completionSchema.safeParse(payload);

  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message };
  }

  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    return { success: false, message: "Please sign in to check in." };
  }

  const { data: existing } = await supabase
    .from("completions")
    .select("id, habit_id, completed_at, notes, created_at")
    .eq("habit_id", parsed.data.habit_id)
    .eq("completed_at", parsed.data.completed_at)
    .maybeSingle();

  if (existing) {
    return {
      success: true,
      message: "Already completed today.",
      completion: existing as Completion,
    };
  }

  const { data, error } = await supabase
    .from("completions")
    .insert({
      habit_id: parsed.data.habit_id,
      completed_at: parsed.data.completed_at,
    })
    .select("id, habit_id, completed_at, notes, created_at")
    .single();

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/dashboard");

  return { success: true, message: "Check-in saved.", completion: data as Completion };
}

/**
 * Removes a completion for a given habit/date (undo).
 */
export async function removeCompletion(payload: z.infer<typeof completionSchema>) {
  const parsed = completionSchema.safeParse(payload);

  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message };
  }

  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    return { success: false, message: "Please sign in to update a check-in." };
  }

  const { error } = await supabase
    .from("completions")
    .delete()
    .eq("habit_id", parsed.data.habit_id)
    .eq("completed_at", parsed.data.completed_at);

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/dashboard");

  return { success: true, message: "Check-in removed." };
}
