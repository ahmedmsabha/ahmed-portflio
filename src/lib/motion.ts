import { useSyncExternalStore } from "react";

/*
 * One switch for everything that moves by itself. It follows the system setting
 * until the visitor chooses, then remembers that choice (WCAG 2.2.2).
 */
const KEY = "motion";
const listeners = new Set<() => void>();
const system = () => window.matchMedia("(prefers-reduced-motion: reduce)");
let choice: string | null | undefined;

export function isStill() {
  if (choice === undefined) {
    try {
      choice = localStorage.getItem(KEY);
    } catch {
      choice = null;
    }
  }
  return choice ? choice === "off" : system().matches;
}

export function setStill(still: boolean) {
  choice = still ? "off" : "on";
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    // Storage is blocked: the choice still holds for this visit.
  }
  for (const listener of listeners) listener();
}

export function onMotionChange(listener: () => void) {
  const query = system();
  listeners.add(listener);
  query.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    query.removeEventListener("change", listener);
  };
}

export const useStill = () => useSyncExternalStore(onMotionChange, isStill, () => false);
