import { createClient } from "@/lib/supabase/server";
import type { Habit } from "@/types/habit";

/**
 * Fetch habits for the current authenticated user.
 */
export async function getHabits(): Promise<Habit[]> {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    return [];
  }

  const { data, error } = await supabase
    .from("habits")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return [];
  }

  return (data ?? []) as Habit[];
}
