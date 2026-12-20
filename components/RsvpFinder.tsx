"use client";
import { useEffect, useId, useRef, useState } from "react";
import type { GuestMatch } from "@/lib/wedding";

const MIN = 1;
const letters = (s: string) => s.replace(/[^\p{L}\p{N}]/gu, "").length;
export const initials = (name: string) => {
  const p = name.trim().split(/\s+/).filter(Boolean);
  return ((p[0]?.[0] ?? "") + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
};
const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** The name with the typed word starts highlighted: "Juan <mark>Dela</mark> Cruz". */
function Highlight({ name, query }: { name: string; query: string }) {
  const typed = fold(query).split(/[^a-z0-9]+/).filter(Boolean);
  return (
    <>
      {name.split(/(\s+)/).map((part, i) => {
        const f = fold(part);
        const hit = typed.filter((t) => f.startsWith(t)).sort((a, b) => b.length - a.length)[0];
        return hit ? <span key={i}><mark>{part.slice(0, hit.length)}</mark>{part.slice(hit.length)}</span> : <span key={i}>{part}</span>;
      })}
    </>
  );
}

/** Step 1 (search mode): type part of your name, pick it from live suggestions. */
export function GuestFinder({ inputRef, onPick }: { inputRef: React.RefObject<HTMLInputElement | null>; onPick: (g: GuestMatch) => void }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState<{ matches: GuestMatch[]; suggestions: GuestMatch[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();
  const reqId = useRef(0);
  const cache = useRef(new Map<string, { matches: GuestMatch[]; suggestions: GuestMatch[] }>());

  useEffect(() => {
    const term = q.trim();
    setActive(0);
    if (letters(term) < MIN) { setRes(null); setBusy(false); return; }
    const hit = cache.current.get(term.toLowerCase());
    if (hit) { setRes(hit); setBusy(false); return; }
    const ctl = new AbortController();
    const id = ++reqId.current;
    setBusy(true);
    const t = setTimeout(async () => {
      setFailed(false);
      try {
        const r = await fetch(`/api/rsvp?q=${encodeURIComponent(term)}`, { signal: ctl.signal, cache: "no-store" });
        const data = await r.json();
        if (!data.ok) throw new Error(data.error);
        const out = { matches: data.matches ?? [], suggestions: data.suggestions ?? [] };
        cache.current.set(term.toLowerCase(), out);
        if (id === reqId.current) setRes(out);
      } catch (e) {
        if ((e as Error).name !== "AbortError") { setFailed(true); setRes(null); }
      } finally { if (id === reqId.current) setBusy(false); }
    }, 120);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [q]);

  const options = res ? (res.matches.length ? res.matches : res.suggestions) : [];
  const typed = letters(q.trim()) >= MIN;
  const open = typed && (busy && !res ? true : failed || !!res);

  // the dropdown floats over the page (like Google): it never pushes the card. Its height fits the space
  // left above the bottom of the screen, or above the phone keyboard.
  const combo = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(320);
  useEffect(() => {
    if (!open) return;
    const fit = () => {
      const r = combo.current?.getBoundingClientRect();
      const vv = window.visualViewport;
      const bottom = vv ? vv.height + vv.offsetTop : window.innerHeight;
      if (r) setRoom(Math.max(130, Math.min(360, bottom - r.bottom - 14)));
    };
    fit();
    window.visualViewport?.addEventListener("resize", fit);
    window.addEventListener("resize", fit);
    return () => { window.visualViewport?.removeEventListener("resize", fit); window.removeEventListener("resize", fit); };
  }, [open]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && q) { e.stopPropagation(); setQ(""); return; }
    if (!options.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % options.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + options.length) % options.length); }
    else if (e.key === "Enter") { e.preventDefault(); onPick(options[active]); }
  };

  return (
    <div className="rf">
      <p className="rf-intro">Let&apos;s find your invitation. Start typing your name as written on it.</p>
      <div className={`rf-combo ${open ? "is-open" : ""}`} ref={combo}>
        <div className={`rf-box ${busy ? "is-busy" : ""}`}>
          <svg className="rf-glass" viewBox="0 0 24 24" aria-hidden><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey}
            role="combobox" aria-expanded={open && !!options.length} aria-controls={listId} aria-autocomplete="list"
            aria-activedescendant={options.length ? `${listId}-${active}` : undefined} aria-label="Your name"
            autoComplete="off" autoCapitalize="words" spellCheck={false} placeholder="e.g. Maria Santos" maxLength={80} enterKeyHint="search" />
          {q && <button type="button" className="rf-clear" onClick={() => { setQ(""); inputRef.current?.focus(); }} aria-label="Clear">×</button>}
          <span className="rf-bar" aria-hidden />
        </div>

        {open && (
          <div className="rf-pop" style={{ maxHeight: room }} aria-live="polite">
            {busy && !res && <ul className="rf-list" aria-hidden>{[0, 1, 2].map((i) => <li key={i} className="rf-skel"><span /><span /></li>)}</ul>}
            {failed && <p className="rf-tip">We couldn&apos;t search just now. Please try again in a moment.</p>}
            {res && (
              <>
                {!res.matches.length && !!res.suggestions.length && <p className="rf-dym">Did you mean…</p>}
                {!!options.length && (
                  <ul className="rf-list" id={listId} role="listbox" aria-label={res.matches.length ? "Suggested names" : "Did you mean"}>
                    {options.map((g, i) => (
                      <li key={g.name}>
                        <button type="button" id={`${listId}-${i}`} role="option" aria-selected={i === active}
                          className={i === active ? "on" : ""} onMouseEnter={() => setActive(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => onPick(g)}>
                          <span className="rf-ini" aria-hidden>{initials(g.name)}</span>
                          <span className="rf-name">{res.matches.length ? <Highlight name={g.name} query={q} /> : g.name}</span>
                          <span className={`rf-seat ${g.entourage ? "rf-seat-ent" : ""}`}>{g.entourage ? "Entourage" : `${g.pax} ${g.pax === 1 ? "seat" : "seats"}`}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {!options.length && (
                  <div className="rf-none">
                    <strong>No name matches “{q.trim()}”</strong>
                    <span>Try only your first or last name, as written on your invitation. Still nothing? Message the couple.</span>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/** Step 2 header: the found guest, shown like a place card. */
export function GuestTicket({ guest, onReset }: { guest: GuestMatch; onReset: () => void }) {
  const first = guest.name.trim().split(/\s+/)[0];
  return (
    <div className="rt">
      <span className="rt-seal" aria-hidden>{initials(guest.name)}</span>
      <div className="rt-text">
        <small>We found you</small>
        <strong>Hello, {first}!</strong>
        <span>{guest.name} · {guest.pax} {guest.pax === 1 ? "seat" : "seats"} reserved in your honor</span>
      </div>
      <button type="button" className="rt-reset" onClick={onReset}>Not you?</button>
    </div>
  );
}

/** How many are coming: a row of numbered chips (falls back to a stepper past 8). */
export function PaxPicker({ max, value, onChange }: { max: number; value: number; onChange: (n: number) => void }) {
  if (max > 8) return (
    <div className="rm-stepper">
      <button type="button" onClick={() => onChange(Math.max(1, value - 1))} disabled={value <= 1} aria-label="Fewer guests">−</button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="More guests">+</button>
    </div>
  );
  return (
    <div className="rp" role="radiogroup" aria-label="Number of guests">
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} className={value === n ? "on" : ""} onClick={() => onChange(n)}>{n}</button>
      ))}
    </div>
  );
}

/** Entourage / sponsors: their place is confirmed through their personal invitation (with its link). */
export function EntourageCard({ guest, onReset }: { guest: GuestMatch; onReset: () => void }) {
  const ent = guest.entourage!;
  const first = guest.name.trim().split(/\s+/)[0];
  const href = `/?to=${ent.link}`;
  return (
    <div className="re">
      <div className="rt">
        <span className="rt-seal" aria-hidden>{initials(guest.name)}</span>
        <div className="rt-text">
          <small>{ent.role ? `You’re ${ent.role}` : "Part of our Entourage"}</small>
          <strong>Hello, {first}!</strong>
          <span>{guest.name}{guest.pax > 1 ? ` · ${guest.pax} seats reserved in your honor` : ""}</span>
        </div>
        <button type="button" className="rt-reset" onClick={onReset}>Not you?</button>
      </div>
      <div className="re-note" role="note">
        <svg viewBox="0 0 24 24" aria-hidden><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>
        <p>
          {ent.accepted
            ? <>Your name is already confirmed through your personal invitation. No need to RSVP again!</>
            : <>Your name is confirmed through your personal invitation. Please open it to accept your role.</>}
          <a href={href} className="re-link">Open my personal invitation →</a>
        </p>
      </div>
      <p className="re-sub">Below, you can confirm who&apos;s coming with you and leave a message for the couple.</p>
    </div>
  );
}

/** One name field per extra seat: who is coming with the guest. */
export function CompanionFields({ count, value, onChange }: { count: number; value: string[]; onChange: (v: string[]) => void }) {
  if (count < 1) return null;
  const set = (i: number, v: string) => { const n = [...value]; n[i] = v.slice(0, 80); onChange(n); };
  return (
    <fieldset className="rm-field rm-companions">
      <legend className="rm-label">Who&apos;s coming with you? <em>(full names)</em></legend>
      {Array.from({ length: count }, (_, i) => (
        <input key={i} value={value[i] ?? ""} onChange={(e) => set(i, e.target.value)} autoComplete="off" autoCapitalize="words"
          placeholder={`Guest ${i + 2}’s full name`} aria-label={`Guest ${i + 2} full name`} maxLength={80} />
      ))}
    </fieldset>
  );
}
