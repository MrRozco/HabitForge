import { createClient } from "@/lib/supabase/server";
import type { Completion } from "@/types/completion";

/**
 * Fetch completions for the current authenticated user.
 */
export async function getCompletions(): Promise<Completion[]> {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    return [];
  }

  const { data, error } = await supabase
    .from("completions")
    .select("id, habit_id, completed_at, notes, created_at")
    .order("completed_at", { ascending: false });

  if (error) {
    return [];
  }

  return (data ?? []) as Completion[];
}
