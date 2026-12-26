// 站点身份、文案与首页配置。设计语言沿用 linjun-blog（钴蓝 / 深空 / 发丝线）。

const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://example.com");
if (!["https:", "http:"].includes(origin.protocol) || origin.username || origin.password ||
    origin.search || origin.hash || origin.pathname !== "/") {
  throw new Error("NEXT_PUBLIC_SITE_URL must be a public HTTP(S) origin");
}
// Base path for sub-path hosting (for example a GitHub Pages project site); empty at a domain root.
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
if (BASE_PATH && !/^\/(?!\/)[^\s?#]*$/.test(BASE_PATH)) {
  throw new Error("NEXT_PUBLIC_BASE_PATH must be a path such as /linjun-atlas");
}
// Absolute URL base (origin plus optional base path) for feeds, sitemap and metadata.
const site = new URL(`${BASE_PATH}/`, origin);

export type ContentLocale = "zh" | "en";

export interface Localized<T = string> {
  zh: T;
  en: T;
}

/** Pick the value matching the active locale. */
export function pick<T>(locale: ContentLocale, pair: Localized<T>): T {
  return locale === "en" ? pair.en : pair.zh;
}

export const SITE_CONFIG = {
  name: "LINJUN ATLAS",
  author: "吴林骏",
  url: site.href.replace(/\/$/, ""),
  domain: site.host,
  github: "https://github.com/wulinjun007/linjun-atlas",
  issues: "https://github.com/wulinjun007/linjun-atlas/issues",
  /** 上一代图集：本站的内容来源与数据来源 */
  sourceGallery: "https://wulinjun007.github.io/wulinjun007/",
  sourceGalleryRepo: "https://github.com/wulinjun007/wulinjun007",
  /** 设计语言来源 */
  designReference: "https://wulinjun007.github.io/linjun-blog/",
  /** 最近一批网站更新的日期 */
  dataDate: "2026-12-26",
  published: "2026-12-27",
  total: 223,
  recent: 31,
  newCount: 18,
  updatedCount: 13,
} as const;

export const GITHUB_URL: string = SITE_CONFIG.github;

/** A root-absolute public file such as /linjun-atlas.csv, adjusted for the base path. */
export const publicFile = (path: string) => `${BASE_PATH}${path}`;

/* ------------------------------------------------------------
   Site copy & metadata (per locale)
   ------------------------------------------------------------ */

export const SITE_COPY: Record<ContentLocale, {
  tagline: string;
  description: string;
  metaTitle: string;
}> = {
  zh: {
    tagline: "把 223 个值得打开的网站，做成一座能翻、能搜、能放大的视觉图集。",
    description:
      "LINJUN ATLAS 精品网站图集：收录 223 个公开网站的真实首页截图，6 大内容类型、S/A/B/C 四级价值分层；2026.12.26 最近更新的 31 个网站全量存档。",
    metaTitle: `${SITE_CONFIG.name} · 精品网站图集 · 可视化画廊`,
  },
  en: {
    tagline: "223 websites worth opening, gathered into one visual atlas you can flip through, search and zoom in on.",
    description:
      "LINJUN ATLAS is a visual gallery of 223 public websites with real home-page screenshots, six drawers and four value tiers. All 31 sites updated on 2026-12-26 are archived here.",
    metaTitle: `${SITE_CONFIG.name} · A curated visual website atlas`,
  },
};

/* ------------------------------------------------------------
   Hero rotating keyword (`material` picks the CSS finish)
   ------------------------------------------------------------ */

export const HOME_HERO_WORDS: Array<{ zh: string; en: string; material: string }> = [
  { zh: "截图", en: "screenshots", material: "chrome" },
  { zh: "视觉", en: "visuals", material: "glass" },
  { zh: "交互", en: "interaction", material: "matrix" },
  { zh: "动效", en: "motion", material: "gold" },
  { zh: "灵感", en: "inspiration", material: "prism" },
];

/* ------------------------------------------------------------
   Six drawers: category labels (counts come from data/sites.json)
   ------------------------------------------------------------ */

export type CatCode = "A" | "B" | "C" | "D" | "E" | "F";
export type TierCode = "S" | "A" | "B" | "C";

export const CATEGORY_META: Record<CatCode, {
  short: Localized;
  desc: Localized;
  /** CSS custom property defined for light / dark in gallery.css */
  accent: string;
}> = {
  A: {
    short: { zh: "游戏交互", en: "Game UX" },
    desc: {
      zh: "游戏 UX、玩法机制、交互规范与作品集：从玩家意图到系统反馈的完整作品，看状态、边界与反馈怎么写清楚。",
      en: "Game UX, mechanics, interaction specs and portfolios: complete work that turns player intent into system feedback.",
    },
    accent: "var(--cat-a)",
  },
  B: {
    short: { zh: "智能座舱", en: "Cockpit HMI" },
    desc: {
      zh: "车载交互、座舱模式、设计研究与出行体验：智能座舱 HMI 的模式库、拆解与作品集。",
      en: "In-car interaction, cockpit modes, design research and mobility experiences.",
    },
    accent: "var(--cat-b)",
  },
  C: {
    short: { zh: "设计工具", en: "Design & tools" },
    desc: {
      zh: "设计系统、动效参考、官网 1:1 复刻、纹理资产与创意工作台：可以直接打开对照着用的那一类。",
      en: "Design systems, motion references, pixel-faithful homepage replicas, texture assets and creative workbenches.",
    },
    accent: "var(--cat-c)",
  },
  D: {
    short: { zh: "AI 工作流", en: "AI & workflows" },
    desc: {
      zh: "智能体、自动化、可验证的 AI 工作流：AI 图鉴、编程技能画廊与研究型工具。",
      en: "Agents, automation and verifiable AI workflows: AI atlases, coding-skill galleries and research tools.",
    },
    accent: "var(--cat-d)",
  },
  E: {
    short: { zh: "商业研究", en: "Business & careers" },
    desc: {
      zh: "收入、职业、产业、商业决策与机会研究：把选择拆成可以核算的变量。",
      en: "Income, careers, industries, business decisions and opportunity research — choices broken into variables you can check.",
    },
    accent: "var(--cat-e)",
  },
  F: {
    short: { zh: "生活探索", en: "Life & knowledge" },
    desc: {
      zh: "生活技能、健康安全、叙事与知识地图：那些和日常真正有关的研究与工具。",
      en: "Life skills, health and safety, storytelling and knowledge maps — research and tools that touch everyday life.",
    },
    accent: "var(--cat-f)",
  },
};

export const CATEGORY_ORDER: CatCode[] = ["A", "B", "C", "D", "E", "F"];

/* ------------------------------------------------------------
   Value tiers (same S/A/B/C editorial tiers as wulinjun007)
   ------------------------------------------------------------ */

export const TIER_META: Record<TierCode, {
  label: Localized;
  desc: Localized;
}> = {
  S: {
    label: { zh: "旗舰", en: "Flagship" },
    desc: {
      zh: "深度、完整度与原创性最突出的核心作品",
      en: "The deepest, most complete and original work — start here",
    },
  },
  A: {
    label: { zh: "精选", en: "Curated" },
    desc: {
      zh: "完成度高、可反复使用的工具与研究",
      en: "Polished tools and research worth returning to",
    },
  },
  B: {
    label: { zh: "实用", en: "Practical" },
    desc: {
      zh: "范围清晰、解决具体问题的轻量站点",
      en: "Focused sites that solve one clear problem",
    },
  },
  C: {
    label: { zh: "实验", en: "Experimental" },
    desc: {
      zh: "原型、演示与小规模探索项目",
      en: "Prototypes, demos and small explorations",
    },
  },
};

export const TIER_ORDER: TierCode[] = ["S", "A", "B", "C"];

/* ------------------------------------------------------------
   Featured three (stacked plates on the home page)
   ------------------------------------------------------------ */

export const FEATURED_NAMES: string[] = ["linjun-blog", "ai-atlas", "web-gems-1000"];

/* ------------------------------------------------------------
   How the atlas was made — pairs with an interactive figure, in order
   ------------------------------------------------------------ */

export const PROCESS_STEPS = [
  {
    title: ["截图存档", "Capture"],
    desc: [
      "用无头 Chrome 逐个打开网站首页，等入场动画落定，截下 1440 × 900 的真实首屏，再裁成统一的 16:10 图卡。",
      "A headless Chrome opens every home page, waits for the entrance motion to settle, captures a 1440 × 900 first screen and crops it to one 16:10 ratio.",
    ],
  },
  {
    title: ["分类分层", "Categorise"],
    desc: [
      "按六大内容类型归档，再用 S / A / B / C 四级价值分层，标出完成度、深度与原创性，高价值优先。",
      "Sort into six drawers, then rate each entry S / A / B / C for completeness, depth and originality — best first.",
    ],
  },
  {
    title: ["最近更新全归档", "Archive"],
    desc: [
      "2026.12.26 最近更新的 31 个网站全部存档：18 个新站点补拍截图并纳入图集，13 个已有站点同步到最新版本。",
      "All 31 sites updated on 2026-12-26 are archived: 18 new sites were photographed and added, 13 existing entries refreshed.",
    ],
  },
  {
    title: ["一屏一屏地逛", "Browse"],
    desc: [
      "所有条目配真实截图、亮点说明、分级与直达链接，可以按类型翻、按分级筛、按关键词搜，点开看大图。",
      "Every entry pairs a real screenshot with a note, tier and direct link — filter by drawer or tier, search by keyword, open for a closer look.",
    ],
  },
] as const;

/* ------------------------------------------------------------
   Footer link groups
   ------------------------------------------------------------ */

export const FOOTER_GROUPS: Array<{
  title: Localized;
  links: Array<{ label: Localized; href: string; external?: boolean; cat?: CatCode }>;
}> = [
  {
    title: { zh: "图集", en: "Atlas" },
    links: [
      { label: { zh: "全部 223 个", en: "All 223" }, href: "#gallery" },
      { label: { zh: "最近更新 31", en: "Recently updated 31" }, href: "#recent" },
      { label: { zh: "编辑精选", en: "Editor's picks" }, href: "#works" },
      { label: { zh: "六个抽屉", en: "Six drawers" }, href: "#categories" },
    ],
  },
  {
    title: { zh: "本站", en: "This site" },
    links: [
      { label: { zh: "整理方法", en: "How it's made" }, href: "#thinking" },
      { label: { zh: "关于与反馈", en: "About & feedback" }, href: "#about" },
      { label: { zh: "上一代图集", en: "Previous gallery" }, href: SITE_CONFIG.sourceGallery, external: true },
      { label: { zh: "设计语言 linjun-blog", en: "Design language" }, href: SITE_CONFIG.designReference, external: true },
    ],
  },
  {
    title: { zh: "数据与源码", en: "Data & code" },
    links: [
      { label: { zh: "下载 CSV 名录", en: "Download CSV" }, href: publicFile("/linjun-atlas.csv"), external: true },
      { label: { zh: "GitHub 仓库", en: "GitHub repository" }, href: GITHUB_URL, external: true },
      { label: { zh: "提 Issue / PR", en: "Open an issue" }, href: SITE_CONFIG.issues, external: true },
    ],
  },
];
