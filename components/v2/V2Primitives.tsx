"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

/* ============================================================
   1. Scroll Reveal Primitive (zero CLS, reduced-motion safe)
   ============================================================ */
export function V2Reveal({
  children,
  className = "",
  delay = 0,
  y = 18,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Server-rendered content stays readable until we can observe it below the fold.
  const [visible, setVisible] = useState(true);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !window.IntersectionObserver ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        el.getBoundingClientRect().top < window.innerHeight) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -36px 0px" },
    );
    io.observe(el);
    setVisible(false);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`v2-reveal${visible ? " is-visible" : ""}${className ? ` ${className}` : ""}`}
      style={
        {
          "--reveal-delay": `${delay}ms`,
          "--reveal-y": `${y}px`,
          transition: visible ? undefined : "none",
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}

/* ============================================================
   2. Sliding-Pill Segmented Control (ResizeObserver + Spring)
   ============================================================ */
export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  ariaLabel?: string;
  title?: string;
}

export function V2SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className = "",
  role = "group",
  focusable = true,
}: {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
  className?: string;
  role?: "group" | "tablist";
  focusable?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Map<T, HTMLButtonElement>>(new Map());
  const [pill, setPill] = useState<{ left: number; top: number; width: number; height: number; ready: boolean }>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
  });

  const measure = () => {
    const active = btnRefs.current.get(value);
    if (!active) return;
    setPill({
      left: active.offsetLeft,
      top: active.offsetTop,
      width: active.offsetWidth,
      height: active.offsetHeight,
      ready: true,
    });
  };

  useLayoutEffect(() => {
    measure();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, options.length]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div
      ref={containerRef}
      className={`v2-segmented${className ? ` ${className}` : ""}`}
      role={role}
      aria-label={ariaLabel}
      data-ready={pill.ready ? "true" : "false"}
    >
      <span
        className="v2-segmented__indicator"
        aria-hidden="true"
        style={{
          transform: `translate3d(${pill.left}px, ${pill.top}px, 0)`,
          width: `${pill.width}px`,
          height: `${pill.height}px`,
        }}
      />
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(node) => {
              if (node) btnRefs.current.set(opt.value, node);
              else btnRefs.current.delete(opt.value);
            }}
            type="button"
            role={role === "tablist" ? "tab" : undefined}
            aria-selected={role === "tablist" ? selected : undefined}
            aria-pressed={role === "group" ? selected : undefined}
            aria-label={opt.ariaLabel}
            title={opt.title}
            tabIndex={focusable ? 0 : -1}
            data-selected={selected ? "true" : "false"}
            className="v2-segmented__btn"
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================
   3. Rolling Number (odometer that ticks in when scrolled into view)
   ============================================================ */
export function RollingNumber({ value }: { value: string }) {
  const ref = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRevealed(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const chars = [...value];
  let digitIdx = 0;

  return (
    <strong ref={ref} className="v2-rolling-number">
      <span className="v2-sr-only">{value}</span>
      <span className="v2-rolling-number__visual" aria-hidden="true">
        {chars.map((ch, idx) => {
          if (ch >= "0" && ch <= "9") {
            const target = parseInt(ch, 10);
            const delay = digitIdx * 100;
            digitIdx += 1;
            const steps = Array.from({ length: target + 1 }, (_, n) => n);
            return (
              <span
                key={idx}
                className="v2-rolling-number__digit"
                style={
                  {
                    "--digit-position": revealed ? target : 0,
                    "--roll-delay": `${delay}ms`,
                    "--roll-duration": "980ms",
                  } as CSSProperties
                }
              >
                <span className="v2-rolling-number__track">
                  {steps.map((n) => (
                    <span key={n}>{n}</span>
                  ))}
                </span>
              </span>
            );
          }
          return (
            <span key={idx} className="v2-rolling-number__static">
              {ch}
            </span>
          );
        })}
      </span>
    </strong>
  );
}

/* ============================================================
   4. Brand mark — a viewfinder framing a planet horizon in a deep-space disc
   ============================================================ */
export function LogoMark({ className = "v2-nav__logo-mark" }: { className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      <svg viewBox="0 0 32 32" width="100%" height="100%" focusable="false">
        <defs>
          <radialGradient id="atlas-bg" cx="30%" cy="22%" r="90%">
            <stop offset="0" stopColor="#2338c9" />
            <stop offset="0.55" stopColor="#10184a" />
            <stop offset="1" stopColor="#070a1a" />
          </radialGradient>
          <linearGradient id="atlas-arc" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#7d99ff" />
            <stop offset="0.5" stopColor="#eef4ff" />
            <stop offset="1" stopColor="#7d99ff" />
          </linearGradient>
        </defs>
        <circle cx="16" cy="16" r="16" fill="url(#atlas-bg)" />
        <g fill="none" stroke="#eef4ff" strokeWidth="1.5" strokeLinecap="round">
          <path d="M6.6 10.8V8.4a1.8 1.8 0 0 1 1.8-1.8h2.4" />
          <path d="M25.4 10.8V8.4a1.8 1.8 0 0 0-1.8-1.8h-2.4" />
          <path d="M6.6 21.2v2.4a1.8 1.8 0 0 0 1.8 1.8h2.4" />
          <path d="M25.4 21.2v2.4a1.8 1.8 0 0 1-1.8 1.8h-2.4" />
        </g>
        <path d="M7.6 20.4c2.5-3.5 5.3-5.2 8.4-5.2s5.9 1.7 8.4 5.2" fill="none" stroke="url(#atlas-arc)" strokeWidth="1.5" strokeLinecap="round" />
        <g fill="#bfd0ff">
          <circle cx="10.6" cy="15.4" r="0.85" />
          <circle cx="16" cy="13.4" r="1.05" />
          <circle cx="21.4" cy="15.6" r="0.85" />
        </g>
        <circle cx="24" cy="8.6" r="1.25" fill="#e8f0ff" />
      </svg>
    </span>
  );
}
