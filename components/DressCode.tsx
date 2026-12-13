"use client";
import { useWedding } from "./WeddingProvider";
import Photo from "./Photo";
import SectionDeco from "./SectionDeco";

// Bold every "Semi formal / Formal" (any case/spacing) so the attire stands out.
function highlightAttire(text: string) {
  return text.split(/(semi[\s-]?formal\s*\/\s*formal)/gi).map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="attire-hl">{part}</strong> : part
  );
}

/** The note under the colours: one line = one paragraph, several lines = a bulleted list; a line in CAPITALS heads it. */
function DressNote({ text }: { text: string }) {
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) return <p className="dress-note reveal d1">{highlightAttire(text)}</p>;
  const isHead = (l: string) => /[A-Z]/.test(l) && l === l.toUpperCase();
  const head = isHead(lines[0]) ? lines[0] : "";
  const items = head ? lines.slice(1) : lines;
  return (
    <div className="dress-rules reveal d1">
      {head && <h3 className="dress-rules-head">{head}</h3>}
      <ul>{items.map((l, i) => <li key={i}>{highlightAttire(l)}</li>)}</ul>
    </div>
  );
}

export default function DressCode() {
  const wedding = useWedding();
  const dc = wedding.dressCode;
  const groups = dc.showGroups === false ? [] : dc.groups.filter((g) => !g.hidden);
  const showMotif = dc.showMotif !== false && wedding.motif.length > 0;

  return (
    <section id="dress-code" className="sec-cream">
      <div className="dress-hero">
        <div className="bg-photo"><Photo name="dresscode" alt="" /></div>
        <div className="shade" />
        <div className="inner reveal">
          <p className="eyebrow">Dress Code</p>
          <h2 className="title">What to <em>Wear</em></h2>
          <div className="rule" />
          {dc.subtitle && <p className="dress-sub">{dc.subtitle}</p>}
        </div>
      </div>
      <div className="section dress-body has-deco" style={{ paddingTop: 8 }}>
        <SectionDeco spots={["bl"]} frame={false} />
        {dc.showGuide !== false && dc.guideImage && (
          <figure className="dress-guide reveal d1">
            <img src={dc.guideImage} alt="Guest attire guide in the wedding colors" loading="lazy" decoding="async" />
            <figcaption>Attire Inspiration</figcaption>
          </figure>
        )}
        <div className="narrow">
          {dc.kind && <p className="dress-kind reveal">{dc.kind}</p>}
          {showMotif && (
            <div className="motif reveal d1">
              {wedding.motif.map((c, i) => (
                <div key={c.hex + c.name} className="motif-item" style={{ ["--i" as string]: i }}>
                  <span className="motif-dot" style={{ background: c.hex }} />
                  <span className="motif-name">{c.name}</span>
                </div>
              ))}
            </div>
          )}
          {dc.intro && <DressNote text={dc.intro} />}
          {groups.length > 0 && (
            <div className="dress-cards reveal d1">
              {groups.map((g, i) => (
                <article key={g.title + i} className="dress-card">
                  <h3 className="dress-card-title">{g.title}</h3>
                  {g.image && (
                    <img className="dress-card-img" src={g.image} alt={`${g.title} attire`} loading="lazy" decoding="async" />
                  )}
                  {(g.gentlemen || g.ladies) && (
                    <div className="attire">
                      {g.gentlemen && <div className="attire-col"><h4>Gentlemen</h4><p>{highlightAttire(g.gentlemen)}</p></div>}
                      {g.gentlemen && g.ladies && <span className="attire-sep" aria-hidden />}
                      {g.ladies && <div className="attire-col"><h4>Ladies</h4><p>{highlightAttire(g.ladies)}</p></div>}
                    </div>
                  )}
                  {g.colors.length > 0 && (
                    <div className="swatches">
                      <small>Palette</small>
                      <span className="swatch-row">
                        {g.colors.map((c, k) => <span key={c + k} className="swatch" style={{ background: c }} title={c} />)}
                      </span>
                    </div>
                  )}
                  {g.note && <p className="acc-note">{g.note}</p>}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
