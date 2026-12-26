"use client";

import { useMemo } from "react";
import { usePreferences } from "@/components/SitePreferences";
import {
  CATEGORY_META,
  CATEGORY_ORDER,
  GITHUB_URL,
  SITE_CONFIG,
  pick,
  publicFile,
  type CatCode,
} from "@/lib/site-config";
import type { AtlasItem } from "@/lib/gallery";
import { RollingNumber, V2Reveal } from "./V2Primitives";
import { GemCard } from "./V2Gallery";

/* ------------------------------------------------------------
   Little orbital globe for the featured drawer card
   ------------------------------------------------------------ */
const GLOBE_ROWS = Array.from({ length: 71 }, (_, i) => {
  const angle = ((i - 35) * Math.PI) / 72;
  const x = 130 * Math.cos(angle);
  const y = 130 * Math.sin(angle);
  const bend = (x * x) / 180;
  return `M-${x.toFixed(2)} ${y.toFixed(2)}q${x.toFixed(2)} ${bend.toFixed(2)} ${(2 * x).toFixed(2)} 0`;
}).join("");

function ProductGlobe() {
  return (
    <svg className="v2-product-card__globe" viewBox="-200 -200 400 400" fill="none" stroke="currentColor" aria-hidden="true">
      <defs>
        <radialGradient id="product-ink" gradientUnits="userSpaceOnUse" cx="-46" cy="-65" r="210">
          <stop stopColor="currentColor" stopOpacity="0.22" />
          <stop offset="0.8" stopColor="currentColor" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.46" />
        </radialGradient>
      </defs>
      <circle r="151" strokeDasharray="2 5" opacity="0.38" />
      <g transform="rotate(-24)">
        <path d="M0 -175V175" opacity="0.22" />
        <path
          className="v2-product-card__dots"
          d={GLOBE_ROWS}
          stroke="url(#product-ink)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeDasharray="0.01 5"
        />
        <path d="M-126 -34A193 45 0 1 0 126 -34" />
        <g fill="currentColor" stroke="none">
          <circle cx="-170" cy="21" r="4" />
          <circle cx="184" cy="-13.5" r="3" />
          <circle cy="-151" r="3" />
        </g>
        <circle className="v2-product-card__signal" cx="-170" cy="21" r="9" />
      </g>
    </svg>
  );
}

function CategoryIcon({ id }: { id: CatCode }) {
  return (
    <span
      className="v2-product-card__icon-box"
      style={{ "--icon-accent": CATEGORY_META[id].accent } as React.CSSProperties}
      aria-hidden="true"
    >
      {id === "A" && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7.5 8h9a4.5 4.5 0 0 1 4.4 5.4l-.7 3.3a2 2 0 0 1-3.5.9L15 15.5H9l-1.7 2.1a2 2 0 0 1-3.5-.9l-.7-3.3A4.5 4.5 0 0 1 7.5 8Z" />
          <path d="M8.2 11v3M6.7 12.5h3" />
          <circle cx="15.6" cy="11.6" r="0.7" fill="currentColor" stroke="none" />
          <circle cx="17.4" cy="13.4" r="0.7" fill="currentColor" stroke="none" />
        </svg>
      )}
      {id === "B" && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 15.5 6.2 8.6A2 2 0 0 1 8.1 7.2h7.8a2 2 0 0 1 1.9 1.4L20 15.5" />
          <path d="M3.5 15.5h17v2.7a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-2.7Z" />
          <path d="M12 7.5V15M7.8 15.5a2.2 2.2 0 1 0 4.2-1M16.2 15.5a2.2 2.2 0 1 1-4.2-1" />
        </svg>
      )}
      {id === "C" && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.5 19.5 5.6 15 15.8 4.8a1.8 1.8 0 0 1 2.5 0l.9.9a1.8 1.8 0 0 1 0 2.5L9 18.4l-4.5 1.1Z" />
          <path d="m14 6.6 3.4 3.4M12.5 15.5h7" />
        </svg>
      )}
      {id === "D" && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3.5 13.9 9l5.6 1.9-5.6 1.9L12 18.4l-1.9-5.6L4.5 10.9 10.1 9 12 3.5Z" />
          <path d="M18.5 16v4M16.5 18h4" />
        </svg>
      )}
      {id === "E" && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 20h16" />
          <path d="M7 16.5v-4M12 16.5V7M17 16.5v-6.5" />
          <path d="m5 9.5 4.5-3.5 3.5 2 5-4" />
        </svg>
      )}
      {id === "F" && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="8.5" />
          <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
        </svg>
      )}
    </span>
  );
}

/* ============================================================
   #recent — every site updated on 2026-12-26, archived together
   ============================================================ */
export function V2Recent({
  items,
  onPreview,
}: {
  items: readonly AtlasItem[];
  onPreview: (list: readonly AtlasItem[], idx: number) => void;
}) {
  const { locale, t } = usePreferences();
  const recent = useMemo(
    () =>
      [...items]
        .filter((item) => item.updated === SITE_CONFIG.dataDate)
        .sort((a, b) => (Date.parse(b.updatedAt || "") || 0) - (Date.parse(a.updatedAt || "") || 0) || a.n - b.n),
    [items],
  );
  const newCount = recent.filter((item) => item.fresh === "new").length;
  const updateCount = recent.filter((item) => item.fresh === "update").length;

  return (
    <section id="recent" className="v2-section v2-recent" aria-labelledby="v2-recent-title">
      <div className="v2-section-inner">
        <header className="v2-recent__head">
          <V2Reveal>
            <p className="v2-section-kicker">{t("最近更新 · ARCHIVE", "RECENTLY UPDATED · ARCHIVE")}</p>
            <h2 id="v2-recent-title" className="v2-section-title">
              {t(`${recent.length} 个最近更新的网站，`, `${recent.length} recently updated sites, `)}
              <span>{t("全部存档", "all archived")}</span>
            </h2>
          </V2Reveal>
          <V2Reveal delay={80}>
            <p className="v2-recent__intro">
              {t(
                `2026 年 12 月 26 日，图集一口气更新了 ${recent.length} 个站点：${newCount} 个此前未收录的新站补拍截图并归档，${updateCount} 个已有站点同步到最新版本。按更新时间从新到旧排列。`,
                `On 2026-12-26 the atlas refreshed ${recent.length} sites: ${newCount} brand-new entries were photographed and archived, and ${updateCount} existing entries were synced to their latest version — newest first.`,
              )}
            </p>
          </V2Reveal>
        </header>

        <V2Reveal delay={60}>
          <div className="v2-recent__bar">
            <div className="v2-recent__pills">
              <span className="v2-recent__pill v2-recent__pill--all">
                {t("全部存档", "Archived")} <b>{recent.length}</b>
              </span>
              <span className="v2-recent__pill" data-fresh="new">
                {t("新收录", "New")} <b>{newCount}</b>
              </span>
              <span className="v2-recent__pill" data-fresh="update">
                {t("已更新", "Updated")} <b>{updateCount}</b>
              </span>
              <span className="v2-recent__date">{SITE_CONFIG.dataDate}</span>
            </div>
            <a
              href="#gallery"
              className="v2-recent__more-link"
              onClick={() => window.dispatchEvent(new CustomEvent("atlas:recent"))}
            >
              {t("在完整图集中查看", "See them in the full atlas")} <span aria-hidden="true">→</span>
            </a>
          </div>
        </V2Reveal>

        <div className="v2-gallery__grid v2-recent__grid">
          {recent.map((item, i) => (
            <V2Reveal key={item.n} delay={(i % 3) * 60} y={14}>
              <GemCard
                item={item}
                eager={false}
                onOpen={(picked) => onPreview(recent, recent.findIndex((x) => x.n === picked.n))}
                t={t}
                locale={locale}
              />
            </V2Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   #categories — six drawers, the first one featured with a globe
   ============================================================ */
export function V2Categories({ counts }: { counts: Record<CatCode, number> }) {
  const { locale, t } = usePreferences();

  const handleCardPointerMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--glow-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--glow-y", `${e.clientY - rect.top}px`);
  };

  const jump = (cat: CatCode) => {
    window.dispatchEvent(new CustomEvent("gems:filter", { detail: { cat } }));
  };

  return (
    <section id="categories" className="v2-section" aria-labelledby="v2-categories-title">
      <div className="v2-section-inner">
        <V2Reveal>
          <p className="v2-section-kicker">{t("六大类型 · SIX DRAWERS", "SIX DRAWERS")}</p>
          <h2 id="v2-categories-title" className="v2-section-title">
            {t("分门别类，", "Sorted into ")}
            <span>{t("按心情去逛", "a drawer for every mood")}</span>
          </h2>
        </V2Reveal>

        <div className="v2-product-grid">
          {CATEGORY_ORDER.map((code, idx) => {
            const featured = idx === 0;
            const meta = CATEGORY_META[code];
            const label = pick(locale, meta.short);
            return (
              <V2Reveal key={code} delay={(idx % 3) * 65}>
                <a
                  href="#gallery"
                  onClick={() => jump(code)}
                  className={`v2-product-card${featured ? " v2-product-card--featured" : ""}`}
                  onMouseMove={handleCardPointerMove}
                >
                  <span className="v2-card-mark v2-card-mark--tr" aria-hidden="true" />
                  <span className="v2-card-mark v2-card-mark--bl" aria-hidden="true" />
                  {featured && <ProductGlobe />}
                  <div className="v2-product-card__heading">
                    <CategoryIcon id={code} />
                    <h3>
                      {label}
                      <span className="v2-product-card__count"> {counts[code]}</span>
                    </h3>
                    {!featured && <span className="v2-product-card__chev" aria-hidden="true">→</span>}
                  </div>
                  <p>{pick(locale, meta.desc)}</p>
                  {featured && (
                    <span className="v2-product-card__more">
                      {t("去图集看这一类", "Browse this drawer")}
                      <span aria-hidden="true">→</span>
                    </span>
                  )}
                </a>
              </V2Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   Statistics — four rolling counters (audience) & three engineering notes
   ============================================================ */
export function V2Stats({
  total,
  shots,
  recent,
  newCount,
}: {
  total: number;
  shots: number;
  recent: number;
  newCount: number;
}) {
  const { t } = usePreferences();
  return (
    <section className="v2-statistics v2-statistics--audience" aria-label={t("数据概览", "At a glance")}>
      <div className="v2-section-inner v2-statistics__grid v2-statistics__grid--audience">
        <div>
          <RollingNumber value={`${total}`} />
          <span>{t("收录网站", "Sites collected")}</span>
        </div>
        <div>
          <RollingNumber value={`${shots}`} />
          <span>{t("首页实拍截图", "Home-page captures")}</span>
        </div>
        <div>
          <RollingNumber value={`${recent}`} />
          <span>{t("最近更新存档", "Recently updated")}</span>
        </div>
        <div>
          <RollingNumber value={`${newCount}`} />
          <span>{t("本次新收录站点", "Newly added this batch")}</span>
        </div>
      </div>
    </section>
  );
}

export function V2StatsGlow() {
  const { t } = usePreferences();
  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--glow-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--glow-y", `${e.clientY - rect.top}px`);
  };
  return (
    <section className="v2-statistics v2-statistics--grid" aria-label={t("站点说明", "About this build")}>
      <div
        className="v2-section-inner v2-statistics__grid v2-statistics__grid--glow"
        onMouseMove={handleMove}
      >
        <div>
          <RollingNumber value="0" />
          <span>{t("第三方追踪与外部字体请求", "Third-party trackers or external font requests")}</span>
        </div>
        <div>
          <RollingNumber value="1" />
          <span>{t("张静态页面，纯前端筛选", "Static page, filtered entirely in the browser")}</span>
        </div>
        <div>
          <RollingNumber value="2" />
          <span>{t("套主题，深浅随心切换", "Themes — light and dark, your call")}</span>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   #about — share & feedback panel
   ============================================================ */
export function V2Share() {
  const { t } = usePreferences();
  return (
    <section id="about" className="v2-section v2-share" aria-labelledby="v2-share-title">
      <V2Reveal className="v2-section-inner v2-share__panel">
        <span className="v2-card-mark v2-card-mark--tr" aria-hidden="true" />
        <span className="v2-card-mark v2-card-mark--bl" aria-hidden="true" />
        <svg
          className="v2-share__plane"
          width="200"
          height="46"
          viewBox="0 0 200 46"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 36C25 42 54 35 52 22C50 11 34 18 40 29C46 40 67 39 82 27" strokeDasharray="2 5" strokeWidth="1.5" opacity=".55" />
          <path d="M84 17 119 4 108 39 99 25 84 17Z" fill="var(--v2-accent-soft)" strokeWidth="2" />
          <path d="M119 4 99 25 96 36 103 31" strokeWidth="2" />
        </svg>
        <h2 id="v2-share-title" className="v2-section-title">
          {t("发现了好网站，", "Found a good site ")}
          <span>{t("告诉我", "I missed?")}</span>
        </h2>
        <p>
          {t("这座图集从上一代「吴林骏网站图集」的 205 个站点长出来，", "This atlas grew out of the 205 sites in the previous gallery, ")}
          <span>{t(
            "最近一次补齐了 18 个新站。如果你知道某个视觉、交互或内容特别出色的网站还没在里面，欢迎到 GitHub 提 Issue 或 PR，把链接和一句亮点发给我。",
            "and the latest batch added 18 new ones. If you know a site with outstanding visuals, interaction or content that isn't here yet, open an issue or a PR on GitHub with the link and a one-line note.",
          )}</span>
        </p>
        <div className="v2-share__actions">
          <a
            href={SITE_CONFIG.issues}
            className="v2-btn v2-btn--main v2-btn--lg v2-btn--capsule"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3a8 8 0 0 0-2.5 15.6c.4.1.5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.2 1.8.9 2.3.7.1-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.5 7.5 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.5 1.1.2 1.9.1 2.1.5.5.8 1.2.8 2.1 0 3.1-1.8 3.8-3.6 4 .3.3.6.8.6 1.6v2c0 .2.1.5.5.4A8 8 0 0 0 12 3Z" />
            </svg>
            {t("去 GitHub 提 Issue", "Open an issue on GitHub")}
          </a>
          <a
            href={publicFile("/linjun-atlas.csv")}
            className="v2-btn v2-btn--ghost v2-btn--lg v2-btn--capsule"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("下载 CSV 名录", "Download the CSV")}
            <span className="v2-btn__arrow" aria-hidden="true">↓</span>
          </a>
          <a
            href={GITHUB_URL}
            className="v2-btn v2-btn--ghost v2-btn--lg v2-btn--capsule"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("GitHub 仓库", "GitHub repository")}
            <span className="v2-btn__arrow" aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="v2-share__meta">
          <span>
            {t("数据更新于", "Data as of")} {SITE_CONFIG.dataDate}
          </span>
          <span>
            {t("共", "Total")} {SITE_CONFIG.total} {t("条，每条都配真实首页截图", "entries, each with a real home-page capture")}
          </span>
          <a href={SITE_CONFIG.sourceGallery} target="_blank" rel="noopener noreferrer">
            {t("上一代图集 ↗", "Previous gallery ↗")}
          </a>
        </div>
      </V2Reveal>
    </section>
  );
}
