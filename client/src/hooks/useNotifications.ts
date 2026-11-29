import { useCallback, useState } from 'react';

export interface Notification {
  id: number;
  text: string;
}

export function useNotification() {
  const [items, setItems] = useState<Notification[]>([]);
  const push = useCallback((text: string) => {
    setItems((prev) => [{ id: Date.now() + Math.random(), text }, ...prev].slice(0, 20));
  }, []);
  const clear = useCallback(() => setItems([]), []);
  return { items, push, clear };
}
