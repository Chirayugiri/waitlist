import { useCallback, useEffect, useState } from "react";
import { fetchWaitlistCount } from "../services/api";

interface UseWaitlistCountResult {
  count: number | null;
  isLoading: boolean;
  setCount: (next: number) => void;
  refresh: () => Promise<void>;
}

/**
 * Fetches the live waitlist count from the backend database.
 * Returns `null` when unavailable so the UI never displays fabricated counts.
 */
export function useWaitlistCount(): UseWaitlistCountResult {
  const [count, setCount] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const value = await fetchWaitlistCount();
      setCount(value);
    } catch {
      setCount((prev) => prev);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchWaitlistCount(controller.signal)
      .then((value) => {
        setCount(value);
      })
      .catch(() => {
        // Leave null if backend is offline — never substitute mock counts.
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  return { count, isLoading, setCount, refresh };
}
