import fs from "node:fs";
import path from "node:path";
import type { AtlasData } from "@/lib/gallery";

/** Read the 223-entry catalogue once at build time (server side only). */
export function getAtlasData(): AtlasData {
  const file = path.join(process.cwd(), "data", "sites.json");
  return JSON.parse(fs.readFileSync(file, "utf8")) as AtlasData;
}
