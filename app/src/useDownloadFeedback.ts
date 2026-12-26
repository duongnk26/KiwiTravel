import { useEffect, useState } from "react";
export function useDownloadFeedback() {
  const [sent, set] = useState(false);
  useEffect(() => {
    if (sent) {
      const id = setTimeout(() => set(false), 1500);
      return () => clearTimeout(id);
    }
  }, [sent]);
  return [sent, set] as const;
}
