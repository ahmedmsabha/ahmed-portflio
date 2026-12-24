import type { Model, ModelContext } from "./kit";
import { books, guides } from "./study";
import { beads, copilot, drone, map, relay, shore, tracking } from "./research";
import { crossing, devices, house } from "./products";
import { shelf } from "./shelf";

export const builders = { books, guides, map, beads, relay, shore, drone, copilot, tracking, devices, house, crossing, shelf } satisfies Record<
  string,
  (context: ModelContext) => Model | Promise<Model>
>;

export type ModelName = keyof typeof builders;
