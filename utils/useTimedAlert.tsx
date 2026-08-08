// useTimedAlert.ts
import { useState, useCallback, useRef } from "react";

export function useTimedAlert(displayMs = 3000, fadeMs = 1000) {
  const [show, setShow] = useState(false);
  const [visible, setVisible] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const trigger = useCallback(() => {
    clearTimers(); // avoid overlapping triggers stomping on each other
    setShow(true);
    requestAnimationFrame(() => setVisible(true));

    const hideTimer = setTimeout(() => {
      setVisible(false);
      const unmountTimer = setTimeout(() => setShow(false), fadeMs);
      timers.current.push(unmountTimer);
    }, displayMs);

    timers.current.push(hideTimer);
  }, [displayMs, fadeMs]);

  return { show, visible, trigger };
}