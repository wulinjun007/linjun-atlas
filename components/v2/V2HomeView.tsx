"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePreferences } from "@/components/SitePreferences";
import {
  CATEGORY_META,
  FEATURED_NAMES,
  HOME_HERO_WORDS,
  SITE_COPY,
  SITE_CONFIG,
  TIER_META,
  pick,
  publicFile,
  type CatCode,
  type TierCode,
} from "@/lib/site-config";
import { atlasId, type AtlasData, type AtlasItem } from "@/lib/gallery";
import "./V2Practice.css";
import { V2HeroCanvas } from "./V2HeroCanvas";
import { GemModal, V2Gallery } from "./V2Gallery";
import { V2PracticeThinking } from "./V2PracticeThinking";
import { V2PracticeWorks, type FeaturedWorkItem } from "./V2PracticeWorks";
import {
  V2Categories,
  V2Recent,
  V2Share,
  V2Stats,
  V2StatsGlow,
} from "./V2HomeSections";

const HERO_WORDS = HOME_HERO_WORDS;

function HeroKeyword({ locale }: { locale: "zh" | "en" }) {
  const button = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const advance = useCallback(() => {
    setIndex((current) => (current + 1) % HERO_WORDS.length);
  }, []);

  useEffect(() => {
    if (!button.current || hovered || keyboardFocus) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let timer: number | undefined;
    const schedule = () => {
      window.clearTimeout(timer);
      if (visible && !document.hidden && !motion.matches) {
        timer = window.setTimeout(advance, 2700);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(button.current);
    motion.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      motion.removeEventListener("change", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [advance, hovered, keyboardFocus, index]);

  const previous = (index + HERO_WORDS.length - 1) % HERO_WORDS.length;
  return (
    <button
      type="button"
      ref={button}
      className="v2-hero__keyword"
      aria-label={locale === "zh" ? `切换关键词，当前为${HERO_WORDS[index][locale]}` : `Next keyword, currently ${HERO_WORDS[index][locale]}`}
      onClick={advance}
      onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => setKeyboardFocus(event.currentTarget.matches(":focus-visible"))}
      onBlur={() => setKeyboardFocus(false)}
    >
      {HERO_WORDS.map(({ zh, en, material }, i) => {
        const word = locale === "zh" ? zh : en;
        return (
          <span
            key={word}
            aria-hidden={i !== index}
            data-position={i === index ? "current" : i === previous ? "out" : "next"}
            data-material={material}
            data-word={word}
          >
            {word}
          </span>
        );
      })}
    </button>
  );
}

function categoryLabel(code: CatCode, locale: "zh" | "en") {
  return pick(locale, CATEGORY_META[code].short);
}

function tierLabel(code: TierCode, locale: "zh" | "en") {
  return pick(locale, TIER_META[code].label);
}

function buildFeatured(items: readonly AtlasItem[], locale: "zh" | "en"): FeaturedWorkItem[] {
  const chosen: AtlasItem[] = [];
  for (const name of FEATURED_NAMES) {
    const hit = items.find((item) => item.name === name);
    if (hit) chosen.push(hit);
  }
  for (const item of items) {
    if (chosen.length >= 3) break;
    if (item.tier === "S" && !chosen.includes(item)) chosen.push(item);
  }
  return chosen.slice(0, 3).map((item, i) => ({
    index: String(i + 1).padStart(2, "0"),
    n: item.n,
    title: item.title,
    desc: item.desc,
    tags: [categoryLabel(item.cat, locale), `${item.tier} ${tierLabel(item.tier, locale)}`],
    kicker: categoryLabel(item.cat, locale),
    href: item.url,
    cover: publicFile(`/thumbs/${atlasId(item.n)}.webp`),
  }));
}

export function V2HomeView({
  items,
  counts,
  tiers,
  meta,
}: {
  items: AtlasItem[];
  counts: Record<CatCode, number>;
  tiers: Record<TierCode, number>;
  meta: AtlasData;
}) {
  const { locale, t } = usePreferences();
  const featured = useMemo(() => buildFeatured(items, locale), [items, locale]);
  const recentCount = useMemo(() => items.filter((item) => item.updated === meta.updated).length, [items, meta.updated]);
  const newCount = useMemo(() => items.filter((item) => item.fresh === "new").length, [items]);

  const [modal, setModal] = useState<{ list: readonly AtlasItem[]; idx: number } | null>(null);
  const openPreview = useCallback((list: readonly AtlasItem[], idx: number) => {
    if (list.length > 0) setModal({ list, idx });
  }, []);
  const closeModal = useCallback(() => setModal(null), []);
  const stepModal = useCallback((delta: number) => {
    setModal((m) => (m ? { ...m, idx: (m.idx + delta + m.list.length) % m.list.length } : m));
  }, []);

  return (
    <>
      <main id="top" className="v2-main">
        {/* 1. Hero */}
        <section className="v2-hero" aria-labelledby="v2-hero-title">
          <div className="v2-hero__content v2-section-inner">
            <h1
              id="v2-hero-title"
              lang={locale}
              aria-label={t(`用截图打开 ${SITE_CONFIG.total} 个精品网站`, `Open ${SITE_CONFIG.total} curated websites with curiosity`)}
            >
              {locale === "en" ? (
                <>
                  <span>Open {SITE_CONFIG.total} sites</span>
                  <span className="v2-hero__phrase">
                    <span>with</span>
                    <HeroKeyword key={locale} locale={locale} />
                  </span>
                </>
              ) : (
                <>
                  <span>用</span>
                  <span className="v2-hero__phrase">
                    <HeroKeyword key={locale} locale={locale} />
                  </span>
                  <span>打开 {SITE_CONFIG.total} 个精品网站</span>
                </>
              )}
            </h1>
            <p className="v2-hero__description">{SITE_COPY[locale].tagline}</p>
            <div className="v2-hero__actions">
              <a href="#gallery" className="v2-btn v2-btn--main v2-btn--lg v2-btn--capsule">
                <span>{t("开始逛图集", "Browse the atlas")}</span>
                <span className="v2-btn__arrow" aria-hidden="true">↓</span>
              </a>
              <a href="#recent" className="v2-btn v2-btn--ghost v2-btn--lg v2-btn--capsule">
                <span>{t(`最近更新 ${recentCount} 个`, `${recentCount} recently updated`)}</span>
                <span className="v2-btn__arrow" aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          <V2HeroCanvas />

          <a href="#recent" className="v2-hero__scroll-cue" aria-label={t("向下滚动探索", "Scroll down to explore")}>
            <span className="v2-hero__scroll-line" aria-hidden="true" />
          </a>
        </section>

        {/* 2. #recent — all 31 sites updated on 2026-12-26, archived together */}
        <V2Recent items={items} onPreview={openPreview} />

        {/* 3. #gallery — the 223-card atlas with filters, search and preview */}
        <V2Gallery items={items} counts={counts} tiers={tiers} onPreview={openPreview} />

        {/* 4. #thinking — how the atlas was made (four interactive figures) */}
        <V2PracticeThinking />

        {/* 5. #works — three plates that stack on scroll */}
        {featured.length > 0 && <V2PracticeWorks works={featured} />}

        {/* 6. #categories — six drawers as product cards */}
        <V2Categories counts={counts} />

        {/* 7. Rolling counters */}
        <V2Stats total={items.length} shots={items.length} recent={recentCount} newCount={newCount} />

        {/* 8. #about — feedback & downloads */}
        <V2Share />

        {/* 9. Engineering notes with the glowing grid */}
        <V2StatsGlow />
      </main>

      {modal && (
        <GemModal
          list={modal.list}
          idx={modal.idx}
          onClose={closeModal}
          onStep={stepModal}
          t={t}
          locale={locale}
        />
      )}
    </>
  );
}
