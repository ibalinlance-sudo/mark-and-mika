import { getContent } from "./content";
import { roleFor, slotOf, statusOf } from "./entourage";
import { loadRows } from "./wishes";
import { slugify, type GuestEntry, type GuestMatch, type Wedding } from "./wedding";

/**
 * Names that already confirmed they're coming: an "attending" row in the RSVP sheet,
 * or an approved personal invite. They drop out of the RSVP search.
 */
/** Entourage members (personal invites with an entourage role): they reply only through their personal invite link. */
export const entourageKeys = (content: Wedding) =>
  new Set((content.invites ?? []).filter((i) => i.name.trim() && slotOf(i.role, content.customRoles)).map((i) => slugify(i.name)));

async function confirmedKeys(content: Wedding): Promise<Set<string>> {
  const out = new Set<string>();
  for (const i of content.invites ?? []) if (statusOf(i) === "approved") out.add(slugify(i.name));
  try {
    // newest row per name wins, so someone who said yes and later declined can be found again
    const latest = new Map<string, string>();
    for (const r of await loadRows()) { const k = slugify(String(r.name ?? "")); if (k) latest.set(k, String(r.attending ?? "")); }
    for (const [k, a] of latest) { if (/^(y|yes|attending|accept)/i.test(a)) out.add(k); else if (/^(n|no|not|decline)/i.test(a)) out.delete(k); }
  } catch (e) { console.error("Could not read RSVP rows for the search", e); }
  return out;
}

const words = (s: string) => slugify(s).split("-").filter(Boolean);
export const clampPax = (n: unknown) => Math.max(1, Math.min(20, Math.round(Number(n) || 1)));

/** The encoded guest list, cleaned: named entries only, one per name. */
export function cleanGuestList(list: unknown): GuestEntry[] {
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: GuestEntry[] = [];
  for (const g of list) {
    const name = String(g?.name ?? "").trim().slice(0, 120);
    const key = slugify(name);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push({ name, pax: clampPax(g?.pax) });
  }
  return out;
}

/** Edit distance, capped: enough to forgive a typo or two ("Cristine" → "Christine"). */
function distance(a: string, b: string, cap = 3): number {
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  // optimal string alignment: insert, delete, replace, or swap two neighbouring letters ("Jaun" → "Juan") = 1 each
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}
// how far a typed word is from a name word: compared with the start of the name word, so half-typed words still count
const wordGap = (typed: string, word: string) => distance(typed, word.slice(0, Math.max(typed.length, Math.min(word.length, typed.length + 1))));
const allowed = (typed: string) => (typed.length >= 6 ? 2 : typed.length >= 4 ? 1 : 0);

/** Name words of `name`, slugified ("María Dela Cruz" → ["maria", "dela", "cruz"]). */
export const nameWords = (name: string) => words(name);
/** Every typed word starts one of the name's words. */
export const prefixMatch = (typed: string[], name: string) => { const nw = words(name); return typed.every((w) => nw.some((n) => n.startsWith(w))); };
/** How far a name is from what was typed, allowing a typo or two per word; null = too far. */
export function fuzzyScore(typed: string[], name: string): number | null {
  const nw = words(name);
  let total = 0;
  for (const w of typed) {
    const best = Math.min(...nw.map((n) => wordGap(w, n)));
    if (best > allowed(w)) return null;
    total += best;
  }
  return total;
}

/**
 * Entourage members as search entries: seats = their pax on the guest list (or 1), plus their personal link and role.
 * They stay findable after accepting, so they can still confirm their companions and leave a message.
 */
export function entourageEntries(content: Wedding): GuestMatch[] {
  const pax = new Map(cleanGuestList(content.rsvp.guestList).map((g) => [slugify(g.name), g.pax]));
  const seen = new Set<string>();
  const out: GuestMatch[] = [];
  for (const i of content.invites ?? []) {
    const name = i.name.trim(), link = slugify(name), slot = slotOf(i.role, content.customRoles);
    if (!name || !slot || seen.has(link) || /†/.test(name)) continue; // † = in loving memory, not a guest
    seen.add(link);
    out.push({ name, pax: pax.get(link) ?? 1, entourage: { link, role: roleFor(slot, content), accepted: statusOf(i) === "approved" } });
  }
  return out;
}

/**
 * Public RSVP search: every word typed must start one of the name's words (suggestions from the first letter),
 * and at most 6 matches come back — enough to find yourself, not to read the guest list.
 * With no match, up to 3 close spellings come back as suggestions ("Did you mean…?").
 */
export async function searchGuests(query: string): Promise<{ matches: GuestMatch[]; suggestions: GuestMatch[] }> {
  const q = words(query.slice(0, 80));
  if (!q.length) return { matches: [], suggestions: [] };
  const content = await getContent();
  const done = await confirmedKeys(content);
  const ent = entourageKeys(content);
  const list: GuestMatch[] = [
    ...entourageEntries(content),
    ...cleanGuestList(content.rsvp.guestList).filter((g) => !done.has(slugify(g.name)) && !ent.has(slugify(g.name))),
  ];
  const matches = list.filter((g) => prefixMatch(q, g.name)).slice(0, 6);
  if (matches.length) return { matches, suggestions: [] };
  const suggestions = list
    .map((g) => ({ g, total: fuzzyScore(q, g.name) }))
    .filter((x): x is { g: GuestMatch; total: number } => x.total !== null)
    .sort((a, b) => a.total - b.total)
    .slice(0, 3)
    .map((x) => x.g);
  return { matches: [], suggestions };
}

/** The encoded entry for this exact name, if any, and whether they already confirmed. */
export async function guestByName(name: string): Promise<(GuestEntry & { confirmed: boolean }) | undefined> {
  const key = slugify(name);
  const content = await getContent();
  const entry = cleanGuestList(content.rsvp.guestList).find((g) => slugify(g.name) === key);
  return entry && { ...entry, confirmed: (await confirmedKeys(content)).has(key) };
}
