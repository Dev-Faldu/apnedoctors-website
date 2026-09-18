import "server-only";
import { makeAccessors } from "./core";
import { snapshot } from "./load";

export type { FieldType, RouteMeta, Snapshot } from "./types";
export const { c, section, collection, meta } = makeAccessors(snapshot);
