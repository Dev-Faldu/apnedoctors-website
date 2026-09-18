import "server-only";
import { join } from "node:path";
import { readSnapshot } from "./core";

export const SNAPSHOT_FILE = join(process.cwd(), ".content", "snapshot.json");
export const snapshot = readSnapshot(SNAPSHOT_FILE);
