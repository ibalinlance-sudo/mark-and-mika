"use client";
import { useMemo, useRef, useState } from "react";
import {
  COLOR_VARS, CUSTOM_PREFIX, SIZE_MAX, SIZE_MIN, SIZE_PARTS, SIZE_ROLES, type SizeRole, DEFAULT_FONT_NAME, FONT_PRESETS, GOOGLE_FONTS, GOOGLE_PREFIX, googleCssUrl, FONT_ROLES, cleanFontName, defaultTheme, fontFace, fontMime, resolveFont,
  type FontRole, type Theme,
} from "@/lib/theme";
import { Card, Section, useUploader } from "./fields";
import { Icon } from "./icons";
import { uploadFont } from "./upload";

const HEX = /^#[0-9a-f]{6}$/i;
const ORIGINAL_CSS: Record<FontRole, string> = { display: "var(--font-display)", body: "var(--font-body)", script: "var(--font-script)" };

/** Choose the fonts and colours of the website, and upload your own fonts. */
export default function ThemeEditor({ theme, onChange, enabled, couple }: { theme?: Partial<Theme>; onChange: (t: Theme) => void; enabled: boolean; couple: string }) {
  const t: Theme = { ...defaultTheme, ...theme, fonts: { ...defaultTheme.fonts, ...theme?.fonts }, customFonts: theme?.customFonts ?? [], colors: theme?.colors ?? {} };
  const set = (patch: Partial<Theme>) => onChange({ ...t, ...patch });
  const setFont = (role: FontRole, v: string) => set({ fonts: { ...t.fonts, [role]: v } });
  const setColor = (k: string, v: string) => {
    const colors = { ...t.colors };
    if (v) colors[k] = v; else delete colors[k];
    set({ colors });
  };

  // every font loaded once in the dashboard so the menus and previews show the real letters
  const faces = useMemo(() => [
    ...FONT_PRESETS.map((p) => resolveFont(p.id)!),
    ...t.customFonts.map((c) => resolveFont(CUSTOM_PREFIX + c.name, t.customFonts)).filter((f) => !!f),
  ].map(fontFace).join(""), [t.customFonts]);
  const familyOf = (role: FontRole) => {
    const f = resolveFont(t.fonts[role], t.customFonts);
    return f ? `"${f.family}", ${FONT_ROLES.find((r) => r.key === role)!.fallback}` : ORIGINAL_CSS[role];
  };
  const color = (k: string) => (HEX.test(t.colors[k] ?? "") ? t.colors[k] : COLOR_VARS.find((c) => c.key === k)!.def);

  // uploads
  const file = useRef<HTMLInputElement>(null);
  const { busy, err, run } = useUploader(enabled);
  const [upErr, setUpErr] = useState("");
  const onFile = (f?: File) => {
    setUpErr("");
    if (!f) return;
    const mime = fontMime(f.name);
    if (!mime) { setUpErr("Please choose a .ttf, .otf, .woff or .woff2 font file."); return; }
    let name = cleanFontName(f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ")) || "My font";
    for (let i = 2; t.customFonts.some((c) => c.name === name); i++) name = `${name.replace(/ \d+$/, "")} ${i}`;
    run(async () => {
      const url = await uploadFont(f, mime);
      set({ customFonts: [...t.customFonts, { name, url }] });
    });
  };
  const removeFont = (name: string) => {
    if (!window.confirm(`Remove the font “${name}”? Text using it goes back to the original font.`)) return;
    const fonts = { ...t.fonts };
    for (const r of FONT_ROLES) if (fonts[r.key] === CUSTOM_PREFIX + name) fonts[r.key] = "";
    set({ customFonts: t.customFonts.filter((c) => c.name !== name), fonts });
  };
  const renameFont = (from: string, to: string) => {
    const name = cleanFontName(to);
    if (!name || t.customFonts.some((c) => c.name === name && c.name !== from)) return;
    const fonts = { ...t.fonts };
    for (const r of FONT_ROLES) if (fonts[r.key] === CUSTOM_PREFIX + from) fonts[r.key] = CUSTOM_PREFIX + name;
    set({ customFonts: t.customFonts.map((c) => (c.name === from ? { ...c, name } : c)), fonts });
  };

  const sizes = t.sizes ?? {};
  const setSize = (part: string, role: SizeRole, v: number) => {
    const row = { ...sizes[part] };
    if (v === 100) delete row[role]; else row[role] = v;
    const next = { ...sizes, [part]: row };
    if (!Object.keys(row).length) delete next[part];
    set({ sizes: next });
  };
  const sizesChanged = Object.keys(sizes).length > 0;
  const sizeOptions = Array.from({ length: (SIZE_MAX - SIZE_MIN) / 5 + 1 }, (_, i) => SIZE_MIN + i * 5);

  const fontsChanged = FONT_ROLES.some((r) => t.fonts[r.key]);
  const colorsChanged = Object.keys(t.colors).length > 0;
  const personal = FONT_ROLES.some((r) => FONT_PRESETS.find((p) => p.id === t.fonts[r.key])?.personal);

  return (
    <Section id="style" title="Fonts & Colors" desc="Choose the lettering, text sizes and colors of the website. The preview updates as you go; press Save to update the live site.">
      <style dangerouslySetInnerHTML={{ __html: faces }} />
      {/* Google Fonts for the samples: only the stylesheet; each font file downloads when a sample uses it */}
      <link rel="stylesheet" href={googleCssUrl(Object.values(GOOGLE_FONTS).flat(), false)} />

      <Card title="Preview">
        <div className="db-theme-preview" style={{ background: color("ivory"), color: color("ink") }}>
          <p style={{ fontFamily: familyOf("script"), color: color("wine") }} className="db-tp-script">Save the Date</p>
          <p style={{ fontFamily: familyOf("display"), color: color("brown") }} className="db-tp-display">{couple}</p>
          <p style={{ fontFamily: familyOf("body"), color: color("ink-soft") }} className="db-tp-body">
            Together with our families, we joyfully invite you to celebrate our wedding.
          </p>
          <span className="db-tp-rule" style={{ background: color("olive") }} />
          <span className="db-tp-btn" style={{ background: color("olive-dark"), fontFamily: familyOf("body") }}>RSVP</span>
          <div className="db-tp-card" style={{ background: color("cream"), borderColor: color("blush-soft") }}>
            <small style={{ fontFamily: familyOf("display"), color: color("muted") }}>Ceremony · 1:30 PM</small>
            <span style={{ color: color("gold-soft"), fontFamily: familyOf("display") }}>Countdown 120 days</span>
          </div>
        </div>
      </Card>

      <Card title="Fonts" aside={
        <button className="db-btn db-btn-ghost" disabled={!fontsChanged}
          onClick={() => window.confirm("Go back to the original fonts?") && set({ fonts: { display: "", body: "", script: "" } })}>Reset</button>
      }>
        <div className="db-font-roles">
          {FONT_ROLES.map((r) => (
            <label key={r.key} className="db-field db-font-role">
              <span className="db-label">{r.label}</span>
              <select value={t.fonts[r.key] ?? ""} onChange={(e) => setFont(r.key, e.target.value)}>
                <option value="">Original — {DEFAULT_FONT_NAME[r.key]}</option>
                {t.customFonts.length > 0 && (
                  <optgroup label="Your uploaded fonts">
                    {t.customFonts.map((c) => <option key={c.name} value={CUSTOM_PREFIX + c.name}>{c.name}</option>)}
                  </optgroup>
                )}
                {([["script", "Script & calligraphy"], ["serif", "Serif & display"], ["sans", "Sans-serif"]] as const).map(([kind, label]) => (
                  <optgroup key={kind} label={`${label} — included`}>
                    {FONT_PRESETS.filter((p) => p.kind === kind).map((p) => <option key={p.id} value={p.id}>{p.name}{p.personal ? " *" : ""}</option>)}
                  </optgroup>
                ))}
                {([["script", "Script & calligraphy"], ["serif", "Serif & display"], ["sans", "Sans-serif"]] as const).map(([kind, label]) => (
                  <optgroup key={`g-${kind}`} label={`${label} — Google Fonts`}>
                    {GOOGLE_FONTS[kind].map((n) => <option key={n} value={GOOGLE_PREFIX + n}>{n}</option>)}
                  </optgroup>
                ))}
              </select>
              <small className="db-hint">{r.hint}</small>
              <span className="db-font-sample" style={{ fontFamily: familyOf(r.key) }}>{r.sample}</span>
            </label>
          ))}
        </div>
        <p className="db-hint">
          Script fonts are best kept for short titles — long paragraphs in a script font are hard to read on phones.
          Google Fonts are free for any use and load from Google when the page opens.
          {personal && <> <b>*</b> marks a free <b>personal-use</b> font: fine for your wedding website, but it needs a paid licence for commercial work.</>}
        </p>
      </Card>

      <Card title="Your fonts" aside={
        <button className="db-btn" disabled={busy || !enabled} onClick={() => file.current?.click()}>
          <Icon name="plus" size={16} />{busy ? "Uploading…" : "Upload font"}
        </button>
      }>
        <input ref={file} type="file" hidden accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2"
          onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
        <p className="db-hint">
          Upload a <b>.ttf</b>, <b>.otf</b>, <b>.woff</b> or <b>.woff2</b> file (up to 4 MB), then choose it in a menu above.
          {!enabled && " Uploads work once the dashboard is connected to Google Sheets."}
        </p>
        {(upErr || err) && <p className="db-err">{upErr || err}</p>}
        {t.customFonts.length > 0 && (
          <ul className="db-font-list">
            {t.customFonts.map((c) => {
              const f = resolveFont(CUSTOM_PREFIX + c.name, t.customFonts);
              const used = FONT_ROLES.filter((r) => t.fonts[r.key] === CUSTOM_PREFIX + c.name).map((r) => r.label);
              return (
                <li key={c.name}>
                  <span className="db-font-sample" style={{ fontFamily: f ? `"${f.family}", serif` : undefined }}>{couple}</span>
                  <input defaultValue={c.name} aria-label="Font name" onBlur={(e) => { renameFont(c.name, e.target.value); e.target.value = c.name; }} />
                  <small className="db-hint">{used.length ? `Used for: ${used.join(", ")}` : "Not used yet"}</small>
                  <span className="db-rowtools"><button type="button" className="db-danger" onClick={() => removeFont(c.name)} aria-label={`Remove ${c.name}`} title="Remove"><Icon name="trash" size={16} /></button></span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card title="Text sizes" aside={
        <button className="db-btn db-btn-ghost" disabled={!sizesChanged}
          onClick={() => window.confirm("Go back to the original text sizes?") && set({ sizes: {} })}>Reset</button>
      }>
        <p className="db-hint">
          Make the headings, subheadings or text of any part of the site bigger or smaller. <b>All sections</b> applies everywhere
          and combines with each part&apos;s own setting. Sizes still adjust to phones and computers automatically.
        </p>
        <div className="db-sizes">
          <div className="db-sizes-row db-sizes-head">
            <span>Part of the site</span>
            {SIZE_ROLES.map((r) => <span key={r.key} title={r.hint}>{r.label}</span>)}
          </div>
          {[{ key: "all", label: "All sections", anchor: "" }, ...SIZE_PARTS].map((part) => (
            <div key={part.key} className={`db-sizes-row ${part.key === "all" ? "is-all" : ""} ${sizes[part.key] ? "is-set" : ""}`}>
              <span className="db-sizes-part">
                {part.label}
                {part.anchor && <a href={`/?view=1#${part.anchor}`} target="_blank" rel="noreferrer" title="Open this part of the site (save first to see changes)"><Icon name="external" size={13} /></a>}
              </span>
              {SIZE_ROLES.map((r) => {
                const v = sizes[part.key]?.[r.key] ?? 100;
                return (
                  <select key={r.key} value={v} aria-label={`${part.label} — ${r.label}`} className={v !== 100 ? "is-set" : ""}
                    onChange={(e) => setSize(part.key, r.key, Number(e.target.value))}>
                    {sizeOptions.map((n) => <option key={n} value={n}>{n === 100 ? "Normal" : `${n}%`}</option>)}
                  </select>
                );
              })}
            </div>
          ))}
        </div>
      </Card>

      <Card title="Colors" aside={
        <button className="db-btn db-btn-ghost" disabled={!colorsChanged}
          onClick={() => window.confirm("Go back to the original colors?") && set({ colors: {} })}>Reset</button>
      }>
        <div className="db-colors">
          {COLOR_VARS.map((c) => {
            const v = t.colors[c.key] ?? "";
            return (
              <div key={c.key} className={`db-color-row ${v ? "is-set" : ""}`}>
                <input type="color" value={color(c.key)} onChange={(e) => setColor(c.key, e.target.value)} aria-label={c.label} />
                <div>
                  <strong>{c.label}</strong>
                  <small className="db-hint">{c.hint}</small>
                </div>
                <HexInput value={v || c.def} onChange={(x) => setColor(c.key, x.toLowerCase() === c.def ? "" : x)} />
                <button type="button" className="db-btn db-btn-ghost db-color-reset" disabled={!v} onClick={() => setColor(c.key, "")} title="Back to the original color">Reset</button>
              </div>
            );
          })}
        </div>
        <p className="db-hint">Photos, the monogram artwork and a few decorative tints keep their own colors.</p>
      </Card>
    </Section>
  );
}

/** A hex code box: you can type freely; the colour changes once the code is complete (#rrggbb). */
function HexInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input className="db-color-hex" value={draft ?? value} spellCheck={false} maxLength={7} aria-label="Hex color code"
      onChange={(e) => { const x = e.target.value.trim(); setDraft(x); if (HEX.test(x)) onChange(x.toLowerCase()); }}
      onBlur={() => setDraft(null)} />
  );
}
