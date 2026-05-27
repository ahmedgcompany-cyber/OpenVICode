import { useEffect, useRef, useState, useCallback } from "react";

export type SSEEvent = {
  type: string;
  [key: string]: unknown;
};

export function useSSE(url: string | null) {
  const [events, setEvents] = useState<SSEEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  const addEvent = useCallback((event: SSEEvent) => {
    setEvents((prev) => [...prev, event]);
  }, []);

  useEffect(() => {
    if (!url) return;
    const es = new EventSource(url);
    eventSourceRef.current = es;

    es.onopen = () => setConnected(true);
    es.onerror = () => setConnected(false);

    es.onmessage = (msg) => {
      try {
        const data = JSON.parse(msg.data);
        addEvent(data);
      } catch {}
    };

    return () => {
      es.close();
      eventSourceRef.current = null;
      setConnected(false);
    };
  }, [url, addEvent]);

  return { events, connected, addEvent };
}
