export interface Completion {
  id: string;
  habit_id: string;
  completed_at: string;
  notes: string | null;
  created_at: string;
}

export interface CompletionInsert {
  habit_id: string;
  completed_at: string;
  notes?: string | null;
}
