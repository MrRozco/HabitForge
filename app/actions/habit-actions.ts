"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { Habit } from "@/types/habit";

const habitSchema = z.object({
  name: z.string().min(1, "Habit name is required."),
  description: z.string().optional().nullable(),
  frequency: z.string().min(1, "Frequency is required."),
  target_days: z.array(z.number().int().min(0).max(6)).optional().nullable(),
  reminder_time: z.string().optional().nullable(),
});

const habitUpdateSchema = habitSchema.extend({
  id: z.string().uuid("Invalid habit id."),
});

/**
 * Creates a new habit for the authenticated user.
 */
export async function createHabit(payload: z.infer<typeof habitSchema>) {
  const parsed = habitSchema.safeParse(payload);

  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message };
  }

  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    return { success: false, message: "Please sign in to create a habit." };
  }

  const { data, error } = await supabase
    .from("habits")
    .insert({
      user_id: userData.user.id,
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      frequency: parsed.data.frequency,
      target_days: parsed.data.target_days ?? null,
      reminder_time: parsed.data.reminder_time ?? null,
    })
    .select("*")
    .single();

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/dashboard");

  return { success: true, message: "Habit created.", habit: data as Habit };
}

/**
 * Updates a habit belonging to the authenticated user.
 */
export async function updateHabit(payload: z.infer<typeof habitUpdateSchema>) {
  const parsed = habitUpdateSchema.safeParse(payload);

  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message };
  }

  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    return { success: false, message: "Please sign in to update a habit." };
  }

  const { data, error } = await supabase
    .from("habits")
    .update({
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      frequency: parsed.data.frequency,
      target_days: parsed.data.target_days ?? null,
      reminder_time: parsed.data.reminder_time ?? null,
    })
    .eq("id", parsed.data.id)
    .eq("user_id", userData.user.id)
    .select("*")
    .single();

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/dashboard");

  return { success: true, message: "Habit updated.", habit: data as Habit };
}

/**
 * Deletes a habit belonging to the authenticated user.
 */
export async function deleteHabit(id: string) {
  const parsed = z.string().uuid("Invalid habit id.").safeParse(id);

  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message };
  }

  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    return { success: false, message: "Please sign in to delete a habit." };
  }

  const { error } = await supabase
    .from("habits")
    .delete()
    .eq("id", parsed.data)
    .eq("user_id", userData.user.id);

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/dashboard");

  return { success: true, message: "Habit deleted.", id: parsed.data };
}
