import type { Model, ModelContext } from "./kit";
import { books, guides } from "./study";
import { beads, copilot, drone, map, relay, shore, tracking } from "./research";
import { crossing, devices, house } from "./products";
import { certificate, gallery } from "./certificates";
import { gather, scene, timeline, tool, wall } from "./gather";
import { shelf } from "./shelf";
import { bookcase, openbook } from "./library";
import { scores, signal, windowed } from "./window";

export const builders = { books, guides, map, beads, relay, shore, drone, copilot, tracking, devices, house, crossing, shelf, bookcase, openbook, window: windowed, scores, signal, gather, timeline, wall, scene, tool, gallery, certificate } satisfies Record<
  string,
  (context: ModelContext) => Model | Promise<Model>
>;

export type ModelName = keyof typeof builders;
