import { createContext, useContext } from "react";
import { exhibitOf, exhibits } from "@/data/works";
import type { Text } from "@/data/content";

/** What the window is showing: an entry in a list the visitor can step through. */
export type Shown = { kind: "course" | "work"; list: number[]; at: number };

export const ViewerContext = createContext<(shown: Shown) => void>(() => {});

const everyWork = exhibits.map((_, index) => index);

export function useViewer() {
  const show = useContext(ViewerContext);
  return {
    openWork: (name: Text | string) => show({ kind: "work", list: everyWork, at: exhibitOf(name) }),
    openCourse: (list: number[], at: number) => show({ kind: "course", list, at }),
  };
}
