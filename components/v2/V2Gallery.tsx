"use client";

import {
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { usePreferences } from "@/components/SitePreferences";
import {
  CATEGORY_META,
  CATEGORY_ORDER,
  TIER_META,
  TIER_ORDER,
  pick,
  publicFile,
  type CatCode,
  type TierCode,
} from "@/lib/site-config";
import { atlasId, displayUrl, type AtlasItem } from "@/lib/gallery";
import { V2Reveal, V2SegmentedControl } from "./V2Primitives";
import "./gallery.css";

type CatFilter = "all" | CatCode;
type TierFilter = "all" | TierCode;
type SortMode = "default" | "recent" | "number" | "random";

const PAGE = 36;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(list: readonly T[], seed: number): T[] {
  const out = [...list];
  const rand = mulberry32(seed * 9973 + 17);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function thumbSet(item: AtlasItem) {
  const id = atlasId(item.n);
  const small = publicFile(`/thumbs/s/${id}.webp`);
  const large = publicFile(`/thumbs/${id}.webp`);
  return { src: small, srcSet: `${small} 480w, ${large} 960w` };
}

function bigSrc(item: AtlasItem) {
  return publicFile(`/thumbs/${atlasId(item.n)}.webp`);
}

function categoryLabel(code: CatCode, locale: "zh" | "en") {
  return pick(locale, CATEGORY_META[code].short);
}

function tierLabel(code: TierCode, locale: "zh" | "en") {
  return pick(locale, TIER_META[code].label);
}

function freshnessLabel(item: AtlasItem, locale: "zh" | "en") {
  if (item.fresh === "new") return locale === "en" ? "New" : "新收录";
  if (item.fresh === "update") return locale === "en" ? "Updated" : "已更新";
  return "";
}

function initials(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return "◆";
  const first = [...trimmed][0];
  return /[a-z]/i.test(first) ? first.toUpperCase() : first;
}

const tierRank: Record<TierCode, number> = { S: 0, A: 1, B: 2, C: 3 };
const recency = (item: AtlasItem) => (item.updatedAt ? Date.parse(item.updatedAt) : 0);

/* ============================================================
   One card in the deck — shared by the full gallery and the recent archive
   ============================================================ */
export const GemCard = memo(function GemCard({
  item,
  eager,
  onOpen,
  t,
  locale,
}: {
  item: AtlasItem;
  eager: boolean;
  onOpen: (item: AtlasItem) => void;
  t: (zh: string, en: string) => string;
  locale: "zh" | "en";
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const media = thumbSet(item);
  const showImage = media && !imgFailed;
  const meta = CATEGORY_META[item.cat];
  const catName = categoryLabel(item.cat, locale);
  const fresh = freshnessLabel(item, locale);

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--glow-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--glow-y", `${e.clientY - rect.top}px`);
  };

  return (
    <article
      className="v2-gem-card"
      style={{ "--cat-accent": meta.accent } as CSSProperties}
      onPointerMove={handleMove}
    >
      <div className="v2-gem-card__frame">
        <button
          type="button"
          className="v2-gem-card__shot"
          aria-label={t(`预览 ${item.title} 的首页截图`, `Preview the home page of ${item.title}`)}
          onClick={() => onOpen(item)}
        >
          {showImage && media ? (
            <img
              src={media.src}
              srcSet={media.srcSet}
              sizes="(max-width: 640px) 100vw, (max-width: 1080px) 50vw, 33vw"
              alt=""
              loading={eager ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
              onError={() => setImgFailed(true)}
            />
          ) : (
            <span className="v2-gem-card__ph" aria-hidden="true">
              <span className="v2-gem-card__ph-glyph">{initials(item.name)}</span>
              <span className="v2-gem-card__ph-host">{item.host}</span>
            </span>
          )}
        </button>
        <span className="v2-gem-card__num" aria-hidden="true">
          No. {atlasId(item.n)}
        </span>
        <span className="v2-gem-card__tier" data-tier={item.tier} title={pick(locale, TIER_META[item.tier].desc)}>
          <b>{item.tier}</b>
          {tierLabel(item.tier, locale)}
        </span>
        {fresh && (
          <span className="v2-gem-card__fresh" data-fresh={item.fresh}>
            {fresh}
          </span>
        )}
        <span className="v2-gem-card__cat" aria-hidden="true">
          {catName}
        </span>
      </div>
      <div className="v2-gem-card__body">
        <h3 className="v2-gem-card__name">
          <button
            type="button"
            className="v2-gem-card__open"
            onClick={() => onOpen(item)}
          >
            {item.title}
          </button>
        </h3>
        <p className="v2-gem-card__desc">{item.desc}</p>
        <div className="v2-gem-card__foot">
          <span className="v2-gem-card__host" title={item.url}>
            {displayUrl(item.url)}
          </span>
          <div className="v2-gem-card__links">
            <a
              className="v2-gem-card__repo"
              href={item.repo}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t(`查看 ${item.title} 的源码`, `View the source of ${item.title}`)}
            >
              {t("源码", "Code")} <span aria-hidden="true">↗</span>
            </a>
            <a
              className="v2-gem-card__visit"
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t(`打开 ${item.title}（新窗口）`, `Open ${item.title} in a new tab`)}
            >
              {t("访问", "Visit")} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
});

/* ============================================================
   Preview dialog — shared by the gallery and the recent archive
   ============================================================ */
export function GemModal({
  list,
  idx,
  onClose,
  onStep,
  t,
  locale,
}: {
  list: readonly AtlasItem[];
  idx: number;
  onClose: () => void;
  onStep: (delta: number) => void;
  t: (zh: string, en: string) => string;
  locale: "zh" | "en";
}) {
  const item = list[idx];
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [item?.n]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        onStep(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        onStep(-1);
      } else if (e.key === "Tab" && panelRef.current) {
        const nodes = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, onStep]);

  if (!item) return null;
  const meta = CATEGORY_META[item.cat];
  const src = bigSrc(item);
  const showImage = src && !imgFailed;
  const fresh = freshnessLabel(item, locale);

  return (
    <div
      className="v2-gem-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="v2-gem-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="v2-gem-modal__panel"
        style={{ "--cat-accent": meta.accent } as CSSProperties}
      >
        <button
          ref={closeRef}
          type="button"
          className="v2-gem-modal__close"
          aria-label={t("关闭预览", "Close preview")}
          onClick={onClose}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        </button>
        <div className="v2-gem-modal__media">
          {showImage && src ? (
            <img src={src} alt={t(`${item.title} 的首页截图`, `Home page of ${item.title}`)} onError={() => setImgFailed(true)} />
          ) : (
            <span className="v2-gem-modal__ph" aria-hidden="true">
              {initials(item.name)}
            </span>
          )}
          <span className="v2-gem-modal__num" aria-hidden="true">
            No. {atlasId(item.n)} / {list.length}
          </span>
          {fresh && (
            <span className="v2-gem-modal__fresh" data-fresh={item.fresh}>
              {fresh}
            </span>
          )}
        </div>
        <div className="v2-gem-modal__body">
          <div className="v2-gem-modal__meta">
            <span className="v2-gem-modal__cat">{categoryLabel(item.cat, locale)}</span>
            <span className="v2-gem-modal__tier" data-tier={item.tier}>
              <b>{item.tier}</b>
              {tierLabel(item.tier, locale)}
            </span>
            <span>{item.host}</span>
            {item.updated && (
              <span className="v2-gem-modal__updated">
                · {t("更新于", "Updated")} {item.updated}
              </span>
            )}
          </div>
          <h3 id="v2-gem-modal-title" className="v2-gem-modal__title">
            {item.title}
          </h3>
          <p className="v2-gem-modal__desc">{item.desc}</p>
          <div className="v2-gem-modal__actions">
            <a
              className="v2-btn v2-btn--main v2-btn--lg v2-btn--capsule"
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{t("访问网站", "Open website")}</span>
              <span className="v2-btn__arrow" aria-hidden="true">↗</span>
            </a>
            <a
              className="v2-btn v2-btn--ghost v2-btn--lg v2-btn--capsule"
              href={item.repo}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{t("查看源码", "View source")}</span>
              <span className="v2-btn__arrow" aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="v2-gem-modal__foot">
            <span>
              {idx + 1} / {list.length}
            </span>
            <span className="v2-gem-modal__demo">
              {pick(locale, TIER_META[item.tier].desc)}
            </span>
            <div className="v2-gem-modal__nav">
              <button
                type="button"
                aria-label={t("上一个", "Previous")}
                title={t("上一个（←）", "Previous (←)")}
                onClick={() => onStep(-1)}
              >
                ←
              </button>
              <button
                type="button"
                aria-label={t("下一个", "Next")}
                title={t("下一个（→）", "Next (→)")}
                onClick={() => onStep(1)}
              >
                →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   The gallery itself
   ============================================================ */
export function V2Gallery({
  items,
  counts,
  tiers,
  onPreview,
}: {
  items: readonly AtlasItem[];
  counts: Record<CatCode, number>;
  tiers: Record<TierCode, number>;
  onPreview: (list: readonly AtlasItem[], idx: number) => void;
}) {
  const { locale, t } = usePreferences();
  const [cat, setCat] = useState<CatFilter>("all");
  const [tier, setTier] = useState<TierFilter>("all");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [sort, setSort] = useState<SortMode>("default");
  const [seed, setSeed] = useState(1);
  const [limit, setLimit] = useState(PAGE);
  const [urlReady, setUrlReady] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  /* --- restore filters from ?cat= / ?tier= / ?sort= / ?q= on first load --- */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const c = params.get("cat");
    if (c && (CATEGORY_ORDER as string[]).includes(c)) setCat(c as CatCode);
    const tr = params.get("tier");
    if (tr && (TIER_ORDER as string[]).includes(tr)) setTier(tr as TierCode);
    const so = params.get("sort");
    if (so === "recent" || so === "number" || so === "random") setSort(so);
    const q = params.get("q");
    if (q) setQuery(q);
    setUrlReady(true);
  }, []);

  /* --- keep the address bar shareable --- */
  useEffect(() => {
    if (!urlReady) return;
    const params = new URLSearchParams();
    if (cat !== "all") params.set("cat", cat);
    if (tier !== "all") params.set("tier", tier);
    if (sort !== "default") params.set("sort", sort);
    if (query.trim()) params.set("q", query.trim());
    const qs = params.toString();
    const next = `${qs ? `?${qs}` : window.location.pathname}${window.location.hash}`;
    window.history.replaceState(null, "", next);
  }, [cat, tier, sort, query, urlReady]);

  /* --- deep links from category cards / footer / recent archive --- */
  useEffect(() => {
    const onFilter = (e: Event) => {
      const detail = (e as CustomEvent<{ cat?: string }>).detail;
      const next = detail?.cat;
      if (next && (CATEGORY_ORDER as string[]).includes(next)) {
        setCat(next as CatCode);
        setTier("all");
        setQuery("");
        setSort("default");
      } else {
        setCat("all");
      }
    };
    const onRecent = () => {
      setCat("all");
      setTier("all");
      setQuery("");
      setSort("recent");
    };
    window.addEventListener("gems:filter", onFilter);
    window.addEventListener("atlas:recent", onRecent);
    return () => {
      window.removeEventListener("gems:filter", onFilter);
      window.removeEventListener("atlas:recent", onRecent);
    };
  }, []);

  const catOptions = useMemo(
    () => [
      {
        value: "all" as CatFilter,
        label: (
          <>
            {t("全部", "All")}
            <span className="v2-segmented__count">{items.length}</span>
          </>
        ),
      },
      ...CATEGORY_ORDER.map((code) => ({
        value: code as CatFilter,
        label: (
          <>
            {pick(locale, CATEGORY_META[code].short)}
            <span className="v2-segmented__count">{counts[code]}</span>
          </>
        ),
      })),
    ],
    [counts, items.length, locale, t],
  );

  const tierOptions = useMemo(
    () => [
      { value: "all" as TierFilter, label: t("全部分级", "All tiers") },
      ...TIER_ORDER.map((code) => ({
        value: code as TierFilter,
        label: (
          <>
            <b className="v2-gallery__tier-letter">{code}</b>
            {tierLabel(code, locale)}
            <span className="v2-segmented__count">{tiers[code]}</span>
          </>
        ),
      })),
    ],
    [locale, t, tiers],
  );

  const sortOptions = useMemo(
    () => [
      { value: "default" as SortMode, label: t("精选优先", "Best first") },
      { value: "recent" as SortMode, label: t("最近更新", "Recent") },
      { value: "number" as SortMode, label: t("按编号", "Numbered") },
      { value: "random" as SortMode, label: t("随机漫游", "Random") },
    ],
    [t],
  );

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    let list = items.filter((item) => {
      if (cat !== "all" && item.cat !== cat) return false;
      if (tier !== "all" && item.tier !== tier) return false;
      if (!q) return true;
      // URLs are deliberately left out: every entry sits on wulinjun007.github.io,
      // so including them would make "linjun" or "github" match the whole atlas.
      const hay = [
        item.title,
        item.desc,
        item.name,
        item.category,
        item.tier,
        CATEGORY_META[item.cat].short.zh,
        CATEGORY_META[item.cat].short.en,
        TIER_META[item.tier].label.zh,
        TIER_META[item.tier].label.en,
        freshnessLabel(item, "zh"),
        freshnessLabel(item, "en"),
      ]
        .join(" ")
        .toLowerCase();
      return q.split(/\s+/).every((part) => hay.includes(part));
    });
    if (sort === "default") {
      list = [...list].sort((a, b) => tierRank[a.tier] - tierRank[b.tier] || a.n - b.n);
    } else if (sort === "recent") {
      list = [...list].sort((a, b) => recency(b) - recency(a) || a.n - b.n);
    } else if (sort === "number") {
      list = [...list].sort((a, b) => a.n - b.n);
    } else if (sort === "random") {
      list = shuffled(list, seed);
    }
    return list;
  }, [items, cat, tier, deferredQuery, sort, seed]);

  /* reset paging whenever the result set changes shape */
  useEffect(() => {
    setLimit(PAGE);
  }, [cat, tier, deferredQuery, sort, seed]);

  /* --- infinite scroll sentinel --- */
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setLimit((current) => Math.min(filtered.length, current + PAGE));
        }
      },
      { rootMargin: "640px 0px 640px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [filtered.length]);

  const openPreview = useCallback(
    (item: AtlasItem) => {
      const idx = filtered.findIndex((x) => x.n === item.n);
      if (idx >= 0) onPreview(filtered, idx);
    },
    [filtered, onPreview],
  );

  const openRandom = useCallback(() => {
    if (!items.length) return;
    const pool = filtered.length > 0 && sort === "random" ? filtered : items;
    const pickIdx = Math.floor(Math.random() * pool.length);
    onPreview(pool, pickIdx);
  }, [filtered, items, sort, onPreview]);

  useEffect(() => {
    const onRandom = () => openRandom();
    window.addEventListener("gems:random", onRandom);
    return () => window.removeEventListener("gems:random", onRandom);
  }, [openRandom]);

  /* --- keyboard shortcuts: ⌘K / Ctrl K or "/" focus search --- */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      } else if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const visible = filtered.slice(0, limit);
  const hasQuery = deferredQuery.trim().length > 0;
  const filtering = cat !== "all" || tier !== "all" || hasQuery;

  const resetFilters = () => {
    setCat("all");
    setTier("all");
    setQuery("");
    setSort("default");
  };

  return (
    <section id="gallery" className="v2-section v2-gallery" aria-labelledby="v2-gallery-title">
      <div className="v2-gallery__backdrop" aria-hidden="true">
        <div className="v2-gallery__dots" />
      </div>
      <div className="v2-section-inner v2-gallery__inner">
        <header className="v2-gallery__head">
          <V2Reveal>
            <p className="v2-section-kicker">{t("图集 · ATLAS", "ATLAS")}</p>
            <h2 id="v2-gallery-title" className="v2-section-title">
              {t("二百二十三个网站，", "223 websites, ")}
              <span>{t("一屏一屏地逛", "one screen at a time")}</span>
            </h2>
          </V2Reveal>
          <V2Reveal delay={90}>
            <p className="v2-gallery__intro">
              {t(
                "点开任意一张看大图与简介，再决定要不要去逛。可以按六大类型翻、按 S / A / B / C 分级筛、按关键词搜，或者让右下角的骰子带你随机漫游。",
                "Open any card for a closer look and a short note, then decide whether to visit. Filter by drawer or tier, search by keyword, or let the dice at the bottom right take you somewhere random.",
              )}
            </p>
          </V2Reveal>
        </header>

        <div className="v2-gallery__toolbar" role="search">
          <div className="v2-gallery__row">
            <div className="v2-gallery__cats">
              <V2SegmentedControl
                options={catOptions}
                value={cat}
                onChange={setCat}
                ariaLabel={t("按类型筛选", "Filter by category")}
              />
            </div>
          </div>
          <div className="v2-gallery__row v2-gallery__row--tools">
            <div className="v2-gallery__tiers">
              <V2SegmentedControl
                options={tierOptions}
                value={tier}
                onChange={setTier}
                ariaLabel={t("按价值分级筛选", "Filter by value tier")}
              />
            </div>
            <label className="v2-gallery__search">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    if (query) setQuery("");
                    else e.currentTarget.blur();
                  }
                }}
                placeholder={t("搜索名称、简介或域名…（⌘K 或 /）", "Search names, notes or domains… (⌘K or /)")}
                aria-label={t("搜索网站", "Search sites")}
                autoComplete="off"
                spellCheck={false}
              />
              <kbd className="v2-gallery__kbd" aria-hidden="true">
                ⌘K
              </kbd>
            </label>
            <div className="v2-gallery__sort">
              <V2SegmentedControl
                options={sortOptions}
                value={sort}
                onChange={setSort}
                ariaLabel={t("排序方式", "Sort order")}
              />
            </div>
          </div>
        </div>

        <div className="v2-gallery__status" aria-live="polite">
          <span>
            {hasQuery ? (
              <>
                {t("找到", "Found")} <strong>{filtered.length}</strong> {t("个结果", "results")}
                {cat !== "all" && <> · {categoryLabel(cat, locale)}</>}
                {tier !== "all" && <> · {tier} {tierLabel(tier, locale)}</>}
              </>
            ) : (
              <>
                {cat === "all" ? t("全部收录", "All sites") : categoryLabel(cat, locale)}
                {tier !== "all" && <> · {tier} {tierLabel(tier, locale)}</>} · <strong>{filtered.length}</strong>{" "}
                {t("个", "sites")}
              </>
            )}
            {filtered.length > 0 && (
              <>
                {" "}
                · {t("已显示", "showing")} {Math.min(limit, filtered.length)}
              </>
            )}
          </span>
          <span className="v2-gallery__status-actions">
            {sort === "random" && (
              <button type="button" className="v2-gallery__status-btn" onClick={() => setSeed((s) => s + 1)}>
                {t("换一批 ↻", "Shuffle ↻")}
              </button>
            )}
            {filtering && (
              <button type="button" className="v2-gallery__status-btn" onClick={resetFilters}>
                {t("清空筛选 ×", "Clear filters ×")}
              </button>
            )}
          </span>
        </div>

        {visible.length === 0 ? (
          <div className="v2-gallery__empty">
            <strong>{t(`没有找到「${query.trim()}」相关的网站`, `Nothing matches “${query.trim()}”`)}</strong>
            <span>{t("换个短一点的关键词，或者清空筛选看看全部。", "Try a shorter keyword, or clear the filters to see everything.")}</span>
            <button type="button" className="v2-btn v2-btn--ghost v2-btn--capsule" onClick={resetFilters}>
              {t("重置筛选", "Reset filters")}
            </button>
          </div>
        ) : (
          <div className="v2-gallery__grid">
            {visible.map((item, i) => (
              <GemCard
                key={item.n}
                item={item}
                eager={i < 6}
                onOpen={openPreview}
                t={t}
                locale={locale}
              />
            ))}
          </div>
        )}

        <div ref={sentinelRef} aria-hidden="true" />
        {filtered.length > visible.length && (
          <div className="v2-gallery__more">
            <button
              type="button"
              className="v2-btn v2-btn--ghost v2-btn--lg v2-btn--capsule"
              onClick={() => setLimit((current) => Math.min(filtered.length, current + PAGE))}
            >
              <span>{t(`再显示 ${Math.min(PAGE, filtered.length - visible.length)} 个`, `Show ${Math.min(PAGE, filtered.length - visible.length)} more`)}</span>
              <span className="v2-btn__arrow" aria-hidden="true">↓</span>
            </button>
            <span className="v2-gallery__more-note">
              {visible.length} / {filtered.length}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
