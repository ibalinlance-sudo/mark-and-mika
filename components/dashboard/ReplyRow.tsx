"use client";
import { useState } from "react";
import { slugify } from "@/lib/wedding";
import { Icon } from "./icons";
import { clampPax } from "./GuestList";
import { ConfirmDialog, EditGuestDialog, EditReplyDialog, type ReplyDraft } from "./ReplyDialog";

export type Row = { row?: number; submittedAt: string; name: string; attending: string; guests: number; phone?: string; message: string; guestLink: string; companions?: string };
/** One line of the table: a reply from the sheet, or (search mode) a guest-list name that hasn't replied. */
export type Line = Row & { pax?: number; waiting?: boolean; viaInvite?: boolean; entourage?: boolean };

const time = (s: string) => { const t = Date.parse(s); return Number.isNaN(t) ? 0 : t; };
const when = (s: string) => time(s) ? new Date(s).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "—";

/** This line's entry on the RSVP guest list (search mode): edited locally, saved with the dashboard's Save. */
export type GuestOps = { pax: number; setPax: (n: number) => void; rename: (name: string) => boolean; remove: () => void };

/**
 * A line of the RSVP Responses table. Edit and delete open dialogs (ReplyDialog).
 * A reply saves straight to the sheet; a guest-list name with no reply yet edits its name and seats (or records a reply).
 */
export default function ReplyRow({ l, n, table, onTable, hidden, onToggleHidden, onSaved, onDeleted, guest, fresh }: {
  l: Line; n: number; table: string; onTable: (t: string) => void;
  hidden: boolean; onToggleHidden: () => void; onSaved: (before: Line, after: Row) => void; onDeleted: (l: Line) => void; guest?: GuestOps; fresh?: boolean;
}) {
  const [showMsg, setShowMsg] = useState(false);
  const [edit, setEdit] = useState<ReplyDraft | null>(null);
  const [gEdit, setGEdit] = useState<{ name: string; seats: number } | null>(null);
  const [ask, setAsk] = useState<"reply" | "guest" | null>(null); // which delete is being confirmed
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const attending = l.waiting ? "" : l.attending;
  const needsTable = attending === "yes" && !!l.name && !table.trim();
  const close = () => { setEdit(null); setGEdit(null); setAsk(null); setErr(""); };
  const start = () => {
    setErr(""); setGEdit(null);
    setEdit({ name: l.name, attending: attending === "no" ? "no" : "yes", guests: Math.max(1, l.guests || l.pax || 1), phone: l.phone ?? "", message: l.message ?? "", seats: guest?.pax ?? 1 });
  };
  const saveGuest = () => {
    if (!gEdit || !guest) return;
    const name = gEdit.name.trim().replace(/\s+/g, " ");
    if (!name) return setErr("Name is required.");
    if (slugify(name) !== slugify(l.name) && !guest.rename(name)) return setErr(`“${name}” is already on the list.`);
    guest.setPax(gEdit.seats);
    close();
  };
  const save = async () => {
    if (!edit) return;
    if (!edit.name.trim()) return setErr("Name is required.");
    setSaving(true); setErr("");
    try {
      const res = await fetch("/api/admin/rsvps", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...edit, row: l.row ?? 0, expectName: l.name }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || `Save failed (${res.status})`);
      if (guest) {
        if (slugify(edit.name) !== slugify(l.name)) guest.rename(edit.name.trim());
        if (edit.seats !== guest.pax) guest.setPax(edit.seats);
      }
      onSaved(l, {
        row: data.row ?? l.row, submittedAt: data.submittedAt ?? l.submittedAt, guestLink: l.guestLink, companions: l.companions,
        name: edit.name.trim(), attending: edit.attending, guests: edit.attending === "yes" ? edit.guests : 0, phone: edit.phone.trim(), message: edit.message.trim(),
      });
      close();
    } catch (e) { setErr(e instanceof Error ? e.message : "Save failed"); }
    finally { setSaving(false); }
  };
  // delete this reply from the sheet (a guest-list name goes back to "No reply")
  const del = async () => {
    if (!l.row) return;
    setSaving(true); setErr("");
    try {
      const res = await fetch("/api/admin/rsvps", {
        method: "DELETE", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ row: l.row, expectName: l.name }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || `Delete failed (${res.status})`);
      close();
      onDeleted(l);
    } catch (e) { setErr(e instanceof Error ? e.message : "Delete failed"); }
    finally { setSaving(false); }
  };
  const askDelete = (what: "reply" | "guest") => { setErr(""); setAsk(what); };
  const who = l.name || "this guest";

  const dialog = ask === "reply" ? (
    <ConfirmDialog title="Delete this reply?" confirm="Delete reply" busy={saving} err={err} onConfirm={del} onClose={() => { setAsk(null); setErr(""); }}
      body={<><b>{who}</b>’s reply{attending === "yes" ? ` (attending, ${l.guests} pax)` : attending === "no" ? " (declined)" : ""} will be removed from your RSVP sheet. This can’t be undone.</>}
      note={guest ? "They stay on your guest list and show as “No reply”, so they can answer again." : undefined} />
  ) : ask === "guest" && guest ? (
    <ConfirmDialog title="Remove from guest list?" confirm="Remove" onConfirm={() => { close(); guest.remove(); }} onClose={() => setAsk(null)}
      body={<><b>{who}</b> will no longer be able to find their name when they RSVP.</>}
      note={l.row ? "Their reply stays in your RSVP sheet. Press Save in the dashboard to keep this change." : "You can undo this right after, and it’s kept when you press Save in the dashboard."} />
  ) : edit ? (
    <EditReplyDialog draft={edit} set={setEdit} isNew={!l.row} hasGuest={!!guest} busy={saving} err={err} onSave={save} onClose={close}
      onDelete={l.row ? () => askDelete("reply") : undefined} onRemoveGuest={guest && l.row ? () => askDelete("guest") : undefined} />
  ) : gEdit && guest ? (
    <EditGuestDialog draft={gEdit} set={(d) => { setGEdit(d); setErr(""); }} err={err} onSave={saveGuest} onClose={close} onRecord={start} onRemove={() => askDelete("guest")} />
  ) : null;

  return (
    <>
    <tr className={`${l.waiting ? "is-waiting" : ""} ${needsTable ? "needs-seat" : ""} ${fresh ? "is-new" : ""}`}>
      <td className="db-rs-n">{n}</td>
      <td className="db-rs-name" title={[l.guestLink && `Personal invite: ${l.guestLink}`, l.row && `Sheet row ${l.row}`].filter(Boolean).join(" · ")}>
        <span className="db-rs-nm">{l.name || <em>(no name)</em>}</span>
        {attending === "yes" && !!l.companions?.trim() && <small className="db-rs-with" title="Coming with them">with {l.companions.split(/\s*;\s*/).filter(Boolean).join(", ")}</small>}
        {l.entourage ? <span className="db-rs-tag db-rs-tag-ent" title="Entourage: answers through their personal invite link">entourage</span>
          : (l.guestLink || l.viaInvite) && <span className="db-rs-tag" title={l.viaInvite ? "Answered their personal invite" : undefined}>invite</span>}
        {!!l.message?.trim() && (
          <>
            <button type="button" className={`db-rs-msgbtn ${showMsg ? "on" : ""} ${hidden ? "is-off" : ""}`} onClick={() => setShowMsg(!showMsg)} aria-expanded={showMsg}
              title={hidden ? "Message hidden from the wishes wall" : "Message shown on the wishes wall"}>
              💬 {showMsg ? "Close" : "Message"}{hidden && !showMsg && <i> · hidden</i>}
            </button>
            {showMsg && (
              <div className={`db-rs-msgbox ${hidden ? "is-off" : ""}`}>
                <p className="db-rs-msgtext">{l.message}</p>
                <label className="db-rs-wallsw">
                  <input type="checkbox" checked={!hidden} onChange={onToggleHidden} />
                  <span className="db-rs-sw" aria-hidden />
                  <span>{hidden ? "Hidden from the wishes wall" : "Shown on the wishes wall"}<small>Visitors {hidden ? "can’t" : "can"} see this message on the website</small></span>
                </label>
              </div>
            )}
          </>
        )}
      </td>
      <td className="db-rs-reply"><span className={`db-rs-pill db-rs-${attending === "yes" || attending === "no" ? attending : "wait"}`}>
        {l.waiting ? "No reply" : attending === "yes" ? "Attending" : attending === "no" ? "Declined" : attending || "—"}
      </span></td>
      <td className="db-rs-num db-rs-pax" data-label="Pax">{attending === "yes" ? l.guests : "–"}{l.pax ? <small>/{l.pax}</small> : null}</td>
      <td className={`db-rs-phone ${l.phone ? "" : "is-empty"}`} data-label="Phone">{l.phone ? <a href={`tel:${l.phone.replace(/[^\d+]/g, "")}`}>{l.phone}</a> : "–"}</td>
      <td className={`db-rs-tbl ${attending === "yes" && l.name ? "" : "is-empty"} ${needsTable ? "needs-table" : ""}`} data-label="Table">
        {attending === "yes" && l.name ? (
          <input className="db-rs-input" list="db-table-names" value={table} placeholder={needsTable ? "Assign" : "—"}
            aria-label={`Table for ${l.name}`} title={needsTable ? "No table yet" : undefined} onChange={(e) => onTable(e.target.value)} />
        ) : "–"}
      </td>
      <td className={`db-rs-date ${time(l.submittedAt) ? "" : "is-empty"}`}>{when(l.submittedAt)}</td>
      <td className="db-rs-act">
        {!l.row && !guest && l.entourage ? (
          <small className="db-rs-via" title="Entourage members answer through their personal invite (Personal Invites tab)">via invite</small>
        ) : l.row || !guest ? (
          <>
            <button type="button" className="db-rs-icon" onClick={start} title={l.row ? "Edit this reply" : "Record a reply for this guest"} aria-label={`Edit ${l.name}`}>
              <Icon name={l.row ? "edit" : "plus"} size={15} />
            </button>
            {!!l.row && (
              <button type="button" className="db-rs-icon db-rs-del" onClick={() => askDelete("reply")} title="Delete this reply" aria-label={`Delete ${l.name}’s reply`}>
                <Icon name="trash" size={15} />
              </button>
            )}
          </>
        ) : (
          <>
            <button type="button" className="db-rs-icon" onClick={() => { setErr(""); setGEdit({ name: l.name, seats: clampPax(guest.pax) }); }} title="Edit name or seats" aria-label={`Edit ${l.name}`}>
              <Icon name="edit" size={15} />
            </button>
            <button type="button" className="db-rs-icon db-rs-del" onClick={() => askDelete("guest")} title="Remove from the guest list" aria-label={`Remove ${l.name}`}>
              <Icon name="trash" size={15} />
            </button>
          </>
        )}
      </td>
    </tr>
    {dialog}
    </>
  );
}
