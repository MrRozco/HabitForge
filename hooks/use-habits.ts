"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Habit } from "@/types/habit";

interface UseHabitsOptions {
  initialHabits?: Habit[];
}

export function useHabits(options: UseHabitsOptions = {}) {
  const initial = useMemo(() => options.initialHabits ?? [], [options.initialHabits]);
  const [habits, setHabits] = useState<Habit[]>(initial);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let isMounted = true;

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.access_token) {
          supabase.realtime.setAuth(session.access_token);
        }
      },
    );

    async function initializeChannel() {
      const { data } = await supabase.auth.getSession();
      if (!isMounted) return;

      if (data.session?.access_token) {
        supabase.realtime.setAuth(data.session.access_token);
      }

      channel = supabase
        .channel("habits-changes")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "habits" },
          (payload) => {
            setHabits((prev) => {
              if (payload.eventType === "INSERT") {
                return [payload.new as Habit, ...prev];
              }
              if (payload.eventType === "UPDATE") {
                return prev.map((habit) =>
                  habit.id === payload.new.id ? (payload.new as Habit) : habit,
                );
              }
              if (payload.eventType === "DELETE") {
                return prev.filter((habit) => habit.id !== payload.old.id);
              }
              return prev;
            });
          },
        )
        .subscribe((status) => {
          if (status === "CHANNEL_ERROR") {
            setError("Realtime connection failed.");
          }
        });
    }

    initializeChannel();

    return () => {
      isMounted = false;
      authListener?.subscription.unsubscribe();
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, []);

  return { habits, isLoading, error, setHabits };
}
