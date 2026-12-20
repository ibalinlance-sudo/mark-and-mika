"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Card, Section } from "./fields";
import { slugify, type CustomRole, type GuestEntry, type Invite } from "@/lib/wedding";
import { slotOf, statusOf } from "@/lib/entourage";
import { Icon } from "./icons";
import Seating from "./Seating";
import ReplyRow, { type GuestOps, type Line, type Row } from "./ReplyRow";
import GuestTools from "./GuestList";
type Filter = "all" | "yes" | "no" | "waiting" | "unseated" | "entourage";
type Sort = "recent" | "name";

const REFRESH_MS = 60_000;
const yesNo = (v: string) => { const t = String(v || "").trim().toLowerCase(); return /^(y|yes|attending|accept)/.test(t) ? "yes" : /^(n|no|not|decline)/.test(t) ? "no" : t; };
const time = (s: string) => { const t = Date.parse(s); return Number.isNaN(t) ? 0 : t; };

export default function Rsvps({ children, connected, invites = [], customRoles = [], guestList, onGuestList, hidden = [], onToggleHidden, tables = {}, onSetTable, couple = "" }: {
  children?: React.ReactNode; connected: boolean; invites?: Invite[]; customRoles?: CustomRole[];
  guestList?: GuestEntry[]; onGuestList?: (v: GuestEntry[]) => void; hidden?: string[]; onToggleHidden?: (id: string) => void;
  tables?: Record<string, string>; onSetTable?: (key: string, table: string) => void; couple?: string;
}) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("recent");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [updated, setUpdated] = useState<Date | null>(null);
  const search = !!guestList;
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const [undo, setUndo] = useState<{ list: GuestEntry[]; text: string } | null>(null);
  useEffect(() => { if (!fresh.size) return; const t = setTimeout(() => setFresh(new Set()), 2400); return () => clearTimeout(t); }, [fresh]);
  useEffect(() => { if (!undo) return; const t = setTimeout(() => setUndo(null), 7000); return () => clearTimeout(t); }, [undo]);

  // the guest-list entry behind a line (search mode): seats, rename, remove — saved with the dashboard's Save
  const guestOps = (name: string): GuestOps | undefined => {
    const key = slugify(name);
    const list = guestList ?? [];
    const g = list.find((x) => slugify(x.name) === key);
    if (!g || !onGuestList) return undefined;
    return {
      pax: g.pax,
      setPax: (pax) => onGuestList(list.map((x) => (slugify(x.name) === key ? { ...x, pax } : x))),
      rename: (to) => {
        const k = slugify(to);
        if (k !== key && list.some((x) => slugify(x.name) === k)) return false;
        onGuestList(list.map((x) => (slugify(x.name) === key ? { ...x, name: to } : x)));
        return true;
      },
      remove: () => { setUndo({ list, text: `Removed ${g.name} from the guest list` }); onGuestList(list.filter((x) => slugify(x.name) !== key)); },
    };
  };

  // straight from the "RSVP" tab of the Google Sheet
  const load = useCallback(async () => {
    if (!connected) return;
    setErr(""); setLoading(true);
    try {
      const res = await fetch("/api/admin/rsvps", { cache: "no-store" });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Could not load RSVPs");
      setRows((data.rows as Row[]).map((x, i) => ({ ...x, attending: yesNo(x.attending), row: x.row ?? i + 2 })));
      setUpdated(new Date());
    } catch (e) { setErr(e instanceof Error ? e.message : "Could not load RSVPs"); }
    finally { setLoading(false); }
  }, [connected]);

  // keep in step with the sheet: on open, every minute, and when you come back to this tab
  useEffect(() => {
    load();
    const t = setInterval(() => { if (document.visibilityState === "visible") load(); }, REFRESH_MS);
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    return () => { clearInterval(t); window.removeEventListener("focus", onFocus); };
  }, [load]);

  const tableOf = (r: Row) => (tables[slugify(r.name)] ?? "").trim();

  // replies + (search mode) the guest-list names still waiting, with the seats reserved for each
  // the Entourage (personal invites with an entourage role): always counted, answered only through their invite link
  const entourage = useMemo(() => new Set(invites.filter((i) => i.name.trim() && slotOf(i.role, customRoles)).map((i) => slugify(i.name))), [invites, customRoles]);

  // replies + guest-list names still waiting (search mode) + Entourage members, with the seats reserved for each
  const lines = useMemo<Line[]>(() => {
    if (!rows) return [];
    const pax = new Map((guestList ?? []).filter((g) => g.name.trim()).map((g) => [slugify(g.name), g]));
    const replied = new Set(rows.map((r) => slugify(r.name)));
    const inv = new Map(invites.filter((i) => i.name.trim()).map((i) => [slugify(i.name), i]));
    const out: Line[] = rows.map((r) => ({ ...r, pax: pax.get(slugify(r.name))?.pax, entourage: entourage.has(slugify(r.name)) }));
    const pending = new Map<string, { name: string; pax: number }>();
    for (const [k, g] of pax) pending.set(k, { name: g.name, pax: g.pax });
    for (const k of entourage) if (!pending.has(k)) pending.set(k, { name: inv.get(k)!.name.trim(), pax: 0 });
    for (const [key, g] of pending) {
      if (replied.has(key)) continue;
      // approved their personal invite = confirmed, even before the sheet has their RSVP row
      const st = inv.get(key) ? statusOf(inv.get(key)!) : "pending";
      const seats = g.pax || 1;
      const base = { submittedAt: inv.get(key)?.respondedAt ?? "", name: g.name, message: "", guestLink: "", pax: g.pax || undefined, entourage: entourage.has(key) };
      if (st === "approved") out.push({ ...base, attending: "yes", guests: seats, viaInvite: true });
      else if (st === "declined") out.push({ ...base, attending: "no", guests: 0, viaInvite: true });
      else out.push({ ...base, submittedAt: "", attending: "", guests: 0, waiting: true });
    }
    return out;
  }, [rows, guestList, invites, entourage]);

  const count = useMemo(() => {
    const yes = lines.filter((l) => l.attending === "yes");
    return {
      all: lines.length, yes: yes.length, no: lines.filter((l) => l.attending === "no").length,
      waiting: lines.filter((l) => l.waiting).length, unseated: yes.filter((l) => !tableOf(l)).length,
      entourage: lines.filter((l) => l.entourage).length,
      guests: yes.reduce((n, l) => n + (l.guests || 1), 0),
      reserved: (guestList ?? []).reduce((n, g) => n + (g.name.trim() ? g.pax : 0), 0),
      replies: rows?.length ?? 0,
    };
  }, [lines, guestList, rows, tables]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return lines
      .filter((l) => filter === "all" || (filter === "entourage" ? l.entourage : filter === "waiting" ? l.waiting : filter === "unseated" ? l.attending === "yes" && !tableOf(l) : l.attending === filter))
      .filter((l) => !needle || [l.name, l.phone, l.message, tableOf(l)].concat(l.companions ?? "").some((v) => String(v ?? "").toLowerCase().includes(needle)))
      .sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : (time(b.submittedAt) - time(a.submittedAt)) || ((b.row ?? 0) - (a.row ?? 0)));
  }, [lines, filter, q, sort, tables]);

  // an edited (or newly added) reply: update the list in place, and carry its table over if the name changed
  const saved = (before: Line, after: Row) => {
    setRows((cur) => {
      const list = cur ?? [];
      return before.row && list.some((r) => r.row === before.row) ? list.map((r) => (r.row === before.row ? after : r)) : [...list, after];
    });
    const from = slugify(before.name), to = slugify(after.name);
    const t = tables[from];
    if (from !== to && t && !tables[to]) { onSetTable?.(to, t); onSetTable?.(from, ""); }
  };

  // a deleted reply: drop it, and move the rows below it up one (the sheet just did the same)
  const deleted = (l: Line) => {
    const at = l.row ?? 0;
    setRows((cur) => (cur ?? []).filter((r) => r.row !== at).map((r) => ((r.row ?? 0) > at ? { ...r, row: (r.row ?? 0) - 1 } : r)));
  };

  const tableNames = [...new Set(Object.values(tables).map((t) => t.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const csv = () => {
    const c = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const head = ["Name", "Reply", "Pax", ...(search ? ["Reserved"] : []), "Phone", "Companions", "Table", "Message", "Submitted", "Personal link"];
    const body = shown.map((l) => [l.name, l.waiting ? "no reply" : l.attending, l.attending === "yes" ? l.guests : "", ...(search ? [l.pax ?? ""] : []),
      l.phone ?? "", l.companions ?? "", tableOf(l), l.message, l.submittedAt, l.guestLink]);
    const blob = new Blob(["﻿" + [head, ...body].map((r) => r.map(c).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: url, download: "rsvps.csv" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const FILTERS: [Filter, string, number][] = [
    ["all", "All", count.all], ["yes", "Attending", count.yes], ["no", "Declined", count.no],
    ...(search || count.waiting ? [["waiting", "No reply", count.waiting] as [Filter, string, number]] : []),
    ...(count.entourage ? [["entourage", "Entourage", count.entourage] as [Filter, string, number]] : []),
    ["unseated", "No table", count.unseated],
  ];

  return (
    <Section id="responses" title="RSVP Responses" desc={search
      ? "Search mode: every name on your guest list is shown, with its reply, pax confirmed out of pax reserved, phone and message. Assign tables in the Table column, then Save."
      : "Replies from the RSVP form, personal invites and rows added in the “RSVP” tab of your Google Sheet. Assign tables in the Table column, then Save. Guests find theirs at /table."}>
      {children}
      <Card title={search ? "Guests & responses" : "Responses"}>
      {search && onGuestList && (
        <GuestTools items={guestList ?? []} onChange={onGuestList} invites={invites} customRoles={customRoles}
          onAdded={(keys) => { setFresh(new Set(keys)); setFilter("all"); setQ(""); }} />
      )}
      {!connected ? <p className="db-hint">Connect Google Apps Script to see responses.</p> : (
        <>
          <div className="db-rs-sum">
            <span><b>{rows ? count.replies : "–"}</b> replies</span>
            <span><b>{rows ? count.yes : "–"}</b> attending</span>
            <span><b>{rows ? count.guests : "–"}</b>{search ? <> / {count.reserved}</> : null} pax</span>
            <span><b>{rows ? count.no : "–"}</b> declined</span>
            {(search || !!count.waiting) && <span><b>{rows ? count.waiting : "–"}</b> no reply</span>}
            {!!count.unseated && <button type="button" className="db-rs-alert" onClick={() => setFilter("unseated")} title="Show who still needs a table">
              <b>{count.unseated}</b> need a table</button>}
          </div>

          <div className="db-rs-bar">
            <div className="db-rs-filter" role="tablist" aria-label="Filter replies">
              {FILTERS.map(([f, label, n]) => (
                <button key={f} role="tab" aria-selected={filter === f} className={filter === f ? "on" : ""} onClick={() => setFilter(f)}>{label}<b>{rows ? n : "–"}</b></button>
              ))}
            </div>
            <label className="db-rs-search">
              <Icon name="search" size={15} />
              <input type="search" placeholder="Search name, phone, message…" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <div className="db-rs-actions">
              {updated && <small>{loading ? "Updating…" : `Updated ${updated.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`}</small>}
              <button className="db-btn db-btn-ghost db-rs-sortm" onClick={() => setSort(sort === "recent" ? "name" : "recent")} title="Change the order">
                {sort === "recent" ? "Newest first" : "A → Z"}
              </button>
              <button className="db-btn db-btn-ghost" onClick={load} disabled={loading}>{loading ? "…" : "Refresh"}</button>
              <button className="db-btn db-btn-ghost" onClick={csv} disabled={!shown.length}><Icon name="down" size={15} />CSV</button>
            </div>
          </div>

          {err && <p className="db-err">{err}</p>}
          {rows && !lines.length && <p className="db-hint">No replies yet.</p>}

          {!!lines.length && (
            <div className="db-rs-wrap">
              <table className="db-rs db-rs-resp">
                <thead>
                  <tr>
                    <th className="db-rs-n">#</th>
                    <th><button type="button" className={sort === "name" ? "on" : ""} onClick={() => setSort("name")}>Name{sort === "name" && " ↓"}</button></th>
                    <th>Reply</th>
                    <th className="db-rs-num">Pax</th>
                    <th>Phone</th>
                    <th>Table</th>
                    <th><button type="button" className={sort === "recent" ? "on" : ""} onClick={() => setSort("recent")}>Received{sort === "recent" && " ↓"}</button></th>
                    <th className="db-rs-act"><span className="db-sr">Edit</span></th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((l, i) => (
                    <ReplyRow key={`${l.row ?? "w"}-${slugify(l.name)}`} l={l} n={i + 1}
                      table={tables[slugify(l.name)] ?? ""} onTable={(t) => onSetTable?.(slugify(l.name), t)}
                      hidden={hidden.includes(String(l.submittedAt))} onToggleHidden={() => onToggleHidden?.(String(l.submittedAt))}
                      onSaved={saved} onDeleted={deleted} guest={guestOps(l.name)} fresh={fresh.has(slugify(l.name))} />
                  ))}
                </tbody>
              </table>
              {!shown.length && <p className="db-hint db-rs-empty">Nothing matches this filter.</p>}
              <datalist id="db-table-names">{tableNames.map((t) => <option key={t} value={t} />)}</datalist>
            </div>
          )}
          {rows && <Seating rows={lines} tables={tables} couple={couple} origin={typeof window !== "undefined" ? window.location.origin : ""} />}
        </>
      )}
      {undo && (
        <div className="gl-undo" role="status">
          <span>{undo.text}</span>
          <button type="button" onClick={() => { onGuestList?.(undo.list); setUndo(null); }}>Undo</button>
        </div>
      )}
      </Card>
    </Section>
  );
}
