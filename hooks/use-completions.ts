"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Completion } from "@/types/completion";

interface UseCompletionsOptions {
  initialCompletions?: Completion[];
}

export function useCompletions(options: UseCompletionsOptions = {}) {
  const initial = useMemo(
    () => options.initialCompletions ?? [],
    [options.initialCompletions],
  );
  const [completions, setCompletions] = useState<Completion[]>(initial);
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
        .channel("completions-changes")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "completions" },
          (payload) => {
            setCompletions((prev) => {
              if (payload.eventType === "INSERT") {
                return [payload.new as Completion, ...prev];
              }
              if (payload.eventType === "UPDATE") {
                return prev.map((completion) =>
                  completion.id === payload.new.id
                    ? (payload.new as Completion)
                    : completion,
                );
              }
              if (payload.eventType === "DELETE") {
                return prev.filter(
                  (completion) => completion.id !== payload.old.id,
                );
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

  return { completions, isLoading, error, setCompletions };
}
