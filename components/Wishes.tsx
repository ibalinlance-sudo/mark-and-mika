"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useHiddenSections, useWedding } from "./WeddingProvider";
import { openRsvp } from "./Rsvp";
import Monogram from "./Monogram";

type Wish = { id: string; name: string; message: string };
type Tile = { kind: "photo"; src: string } | { kind: "wish"; wish: Wish };

const SWIPE_PX = 70;  // drag distance that counts as a swipe
const FLY_MS = 480;   // outgoing card flying off the stack
// Time on screen: 7 s minimum, plus reading time (~3.5 words/s), capped at 16 s.
const durationFor = (m: string) => Math.min(16000, Math.max(7000, 2000 + m.split(/\s+/).length * 290));

// First and last initial, skipping titles: "Dr. Ana Reyes Cruz" is AC.
const TITLES = /^(dr|dra|mr|mrs|ms|engr|atty|arch|rev|fr|sr|jr|ii|iii|iv)$/i;
const initials = (name: string) => {
  const words = name.replace(/[^\p{L}\p{M}\s]/gu, "").split(/\s+/).filter(Boolean);
  const main = words.filter((w) => !TITLES.test(w));
  const p = main.length ? main : words;
  return p.length ? (p.length > 1 ? [p[0], p[p.length - 1]] : p).map((w) => [...w][0].toUpperCase()).join("") : "♡";
};
const excerpt = (m: string, n = 90) => (m.length > n ? m.slice(0, m.lastIndexOf(" ", n) > 30 ? m.lastIndexOf(" ", n) : n) + "…" : m);
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** A compact, swipeable stack of wishes over drifting columns of photos and notes. */
export default function Wishes() {
  const wedding = useWedding();
  const rsvpOn = !useHiddenSections().includes("rsvp");
  const [wishes, setWishes] = useState<Wish[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [dx, setDx] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  // the card that was on top, flying away while the next one is already in place underneath it
  const [ghost, setGhost] = useState<{ wish: Wish; side: "left" | "right"; dx: number; k: number } | null>(null);
  const ref = useRef<HTMLElement>(null);
  const drag = useRef<{ x: number; id: number } | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/wishes", { cache: "no-store" });
      const data = await res.json();
      setWishes(Array.isArray(data.wishes) ? data.wishes : []);
    } catch { setWishes([]); }
  }, []);

  useEffect(() => {
    load();
    const onRefresh = () => setTimeout(load, 800);
    window.addEventListener("wishes-refresh", onRefresh);
    return () => window.removeEventListener("wishes-refresh", onRefresh);
  }, [load]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const n = wishes?.length ?? 0;
  const current = n ? wishes![idx % n] : null;
  const dur = current ? durationFor(current.message) : 8000;

  // next: the top card flies off and the one beneath slides up (no remount, so its text is already there).
  // previous: the earlier card slides back in on top from the left.
  const go = useCallback((d: number, from = 0) => {
    if (n < 2 || !wishes) return;
    if (d > 0) setGhost((g) => ({ wish: wishes[idx % n], side: from > 0 ? "right" : "left", dx: from, k: (g?.k ?? 0) + 1 }));
    setDir(d > 0 ? 1 : -1);
    setDx(0);
    setIdx((i) => (((i + d) % n) + n) % n);
  }, [n, wishes, idx]);

  useEffect(() => {
    if (!ghost) return;
    const t = setTimeout(() => setGhost(null), FLY_MS);
    return () => clearTimeout(t);
  }, [ghost]);

  // auto-advance while on screen and not being touched
  useEffect(() => {
    if (!visible || paused || n < 2) return;
    const t = setTimeout(() => go(1), dur);
    return () => clearTimeout(t);
  }, [visible, paused, n, idx, dur, go]);

  // background: photos and wish notes alternated, shuffled once per load
  const gallery = wedding.photos.gallery;
  const cols = useMemo(() => {
    const ws = shuffle(wishes ?? []);
    const ps = shuffle(gallery);
    if (!ws.length) return [];
    return [0, 1, 2, 3].map((c) => Array.from({ length: 6 }, (_, k): Tile => {
      const i = c * 3 + k;
      return (k + c) % 2 === 0 && ps.length ? { kind: "photo", src: ps[i % ps.length] } : { kind: "wish", wish: ws[i % ws.length] };
    }));
  }, [wishes, gallery]);

  // hidden until there is at least one wish (and when switched off in the dashboard)
  if (wedding.rsvp.showWishes === false || !n || !current) return <section id="wishes" ref={ref} hidden />;

  const stack = Array.from({ length: Math.min(3, n) }, (_, k) => wishes![(idx + k) % n]);

  const onDown = (e: React.PointerEvent) => {
    if (n < 2) return;
    drag.current = { x: e.clientX, id: e.pointerId };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setPaused(true);
  };
  const onMove = (e: React.PointerEvent) => { if (drag.current?.id === e.pointerId) setDx(e.clientX - drag.current.x); };
  const onUp = (e: React.PointerEvent) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    setPaused(false);
    if (Math.abs(dx) >= SWIPE_PX || Math.abs(dx) < 6) go(1, dx); // a swipe either way, or a tap, moves on
    else setDx(0);
  };

  return (
    <section id="wishes" ref={ref} className={`wishes ${visible ? "is-visible" : ""}`}>
      <div className="wd-cols" aria-hidden>
        {cols.map((col, c) => (
          <div key={c} className={`wd-col wd-col-${c}`}>
            <div className="wd-rise">
              {[0, 1].map((dup) => (
                <div key={dup} className="wd-set">
                  {col.map((t, i) => t.kind === "photo" ? (
                    <div key={`${dup}-${i}`} className="wd-photo"><img src={t.src} alt="" loading="lazy" decoding="async" /></div>
                  ) : (
                    <div key={`${dup}-${i}`} className={`wd-card ${["", "is-sage", "is-wine"][(i + c) % 3]}`}>
                      <p>{excerpt(t.wish.message)}</p>
                      <b>{t.wish.name}</b>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="wishes-veil" aria-hidden />

      <div className="wishes-inner">
        <header className="wishes-head">
          <p className="wishes-eyebrow">Love Notes</p>
          <h2 className="wishes-title">Wishes for {wedding.groom} &amp; {wedding.bride}</h2>
          <p className="wishes-count">{n} {n === 1 ? "wish" : "wishes"} and counting</p>
        </header>

        <div className="ws-stack" tabIndex={0} role="group" aria-roledescription="carousel" aria-label="Wishes"
          onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
          onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          {stack.map((w, k) => (
            <figure key={w.id} aria-hidden={k > 0} aria-live={k === 0 ? "polite" : undefined}
              className={`ws-card ws-d${k} ${k === 0 && dir < 0 ? "from-left" : ""} ${k === 0 && dx ? "is-drag" : ""}`}
              style={k === 0 && dx ? { transform: `translateX(${dx}px) rotate(${dx / 18}deg)` } : undefined}
              {...(k === 0 ? { onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp } : {})}>
              {k === 0 && n > 1 && visible && (
                <span className="ws-bar" aria-hidden><i key={idx} className={paused ? "is-paused" : ""} style={{ animationDuration: `${dur}ms` }} /></span>
              )}
              <CardBody w={w} />
            </figure>
          ))}
          {ghost && (
            <figure key={`ghost-${ghost.k}`} aria-hidden className={`ws-card ws-ghost fly-${ghost.side}`}
              style={{ ["--dx" as string]: `${ghost.dx}px`, ["--rot" as string]: `${ghost.dx / 18}deg` }}>
              <CardBody w={ghost.wish} />
            </figure>
          )}
        </div>

        <div className="wish-nav">
          {n > 1 && (
            <button type="button" onClick={() => go(-1)} aria-label="Previous wish">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M15 5l-7 7 7 7" /></svg>
            </button>
          )}
          {rsvpOn && <button type="button" className="wishes-cta" onClick={openRsvp}>Leave a wish</button>}
          {n > 1 && (
            <button type="button" onClick={() => go(1)} aria-label="Next wish">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M9 5l7 7-7 7" /></svg>
            </button>
          )}
        </div>
        {n > 1 && <p className="wish-tip">Swipe or tap for the next wish · {(idx % n) + 1} of {n}</p>}
      </div>
    </section>
  );
}

// Start size by length, then step down until the message fits the card's fixed text area.
const startPx = (m: string) => (m.length <= 70 ? 21 : m.length <= 140 ? 19 : m.length <= 240 ? 17 : 16);
const MIN_PX = 13;

function FitText({ text }: { text: string }) {
  const ref = useRef<HTMLQuoteElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      let px = startPx(text);
      el.classList.remove("is-scroll");
      el.style.fontSize = `${px}px`;
      while (el.scrollHeight > el.clientHeight + 1 && px > MIN_PX) { px -= 0.5; el.style.fontSize = `${px}px`; }
      // a very long wish at the smallest size scrolls inside the card instead of stretching it
      el.classList.toggle("is-scroll", el.scrollHeight > el.clientHeight + 1);
    };
    fit();
    let w = el.clientWidth;
    const ro = new ResizeObserver(() => { if (el.clientWidth !== w) { w = el.clientWidth; fit(); } });
    ro.observe(el);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [text]);
  return <blockquote ref={ref} className="ws-text">{text}</blockquote>;
}

function CardBody({ w }: { w: Wish }) {
  return (
    <>
      <span className="ws-watermark" aria-hidden><Monogram /></span>
      <span className="ws-mark" aria-hidden><i>&ldquo;</i></span>
      <FitText text={w.message} />
      <figcaption className="ws-who">
        <span className="ws-avatar" aria-hidden>{initials(w.name)}</span>
        <span className="ws-from">
          <small>With love,</small>
          <b>{w.name}</b>
        </span>
      </figcaption>
    </>
  );
}
