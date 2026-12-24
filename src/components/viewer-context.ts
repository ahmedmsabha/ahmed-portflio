import { createContext, useContext } from "react";
import { exhibitOf, exhibits } from "@/data/works";
import { tools } from "@/data/tools";
import type { Text } from "@/data/content";

/** What the window is showing: an entry in a list the visitor can step through. */
export type Shown = { kind: "course" | "work" | "story" | "tool"; list: number[]; at: number; /** Where the visitor came from inside the window. */ from?: Shown };

export const ViewerContext = createContext<(shown: Shown) => void>(() => {});

const everyWork = exhibits.map((_, index) => index);
const everyTool = tools.map((_, index) => index);

export function useViewer() {
  const show = useContext(ViewerContext);
  return {
    openWork: (name: Text | string) => show({ kind: "work", list: everyWork, at: exhibitOf(name) }),
    openStory: (list: number[], at: number) => show({ kind: "story", list, at }),
    openTool: (index: number) => show({ kind: "tool", list: everyTool, at: index }),
    openCourse: (list: number[], at: number) => show({ kind: "course", list, at }),
  };
}
