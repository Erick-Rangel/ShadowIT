import { useEffect, useState } from "react";
export function useVerification(key, b) {
  const [ok, setVerified] = useState(null);
  useEffect(() => {
    setVerified(null);
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/solve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: key,
          signal: ctrl.signal,
        });
        const result = await res.json();
        if (!ctrl.signal.aborted)
          setVerified(
            res.ok && JSON.stringify(result.best) === JSON.stringify(b),
          );
      } catch {
        if (!ctrl.signal.aborted) setVerified(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [key]);
  return ok;
}
