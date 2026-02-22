export interface Habit {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  frequency: string;
  target_days: number[] | null;
  reminder_time: string | null;
  created_at: string;
}

export interface HabitInsert {
  name: string;
  description?: string | null;
  frequency: string;
  target_days?: number[] | null;
  reminder_time?: string | null;
}
