import type { CatCode, TierCode } from "@/lib/site-config";

/** How a recently archived site entered the collection. */
export type FreshKind = "" | "new" | "update";

export interface AtlasItem {
  /** 1..223 — stable number used for screenshot file names and card metadata */
  n: number;
  /** Repository / folder slug of the site */
  name: string;
  title: string;
  desc: string;
  /** Live website URL */
  url: string;
  /** Source repository URL */
  repo: string;
  cat: CatCode;
  /** Chinese category label kept alongside the code for search */
  category: string;
  tier: TierCode;
  /** All 223 entries have a real screenshot in public/thumbs */
  shot: "thumb";
  host: string;
  /** "2026-12-26" when the site was refreshed or newly archived in the latest batch */
  updated?: string;
  /** Exact ISO push timestamp of the latest archive batch */
  updatedAt?: string;
  /** "new" = 新收录, "update" = 已更新, "" = earlier gallery entry */
  fresh: FreshKind;
}

export interface AtlasData {
  generated: string;
  updated: string;
  recentCount: number;
  newCount: number;
  items: AtlasItem[];
}

export function catCounts(items: readonly AtlasItem[]): Record<CatCode, number> {
  const counts = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 } as Record<CatCode, number>;
  for (const item of items) counts[item.cat] += 1;
  return counts;
}

export function tierCounts(items: readonly AtlasItem[]): Record<TierCode, number> {
  const counts = { S: 0, A: 0, B: 0, C: 0 } as Record<TierCode, number>;
  for (const item of items) counts[item.tier] += 1;
  return counts;
}

/** 0001-style id used for screenshot file names */
export function atlasId(n: number): string {
  return String(n).padStart(4, "0");
}

/** wulinjun007.github.io/portfolio-room — the readable part of a URL */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}
