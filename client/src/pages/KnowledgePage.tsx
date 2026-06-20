import { useState, useEffect } from 'react';

const LABELS: Record<string, string> = { nutrient: '营养素', supplement: '补剂科普', myth: '误区纠正', funfact: '冷知识' };
const CATS = ['nutrient', 'supplement', 'myth', 'funfact'];

export function KnowledgePage() {
  const [cards, setCards] = useState<Record<string, unknown>[]>([]);
  const [cat, setCat] = useState(''); const [showFavs, setShowFavs] = useState(false);
  const [favs, setFavs] = useState<Record<string, unknown>[]>([]);

  useEffect(() => { load(); loadFavs(); }, [cat, showFavs]);
  async function load() {
    if (showFavs) { const r = await fetch('/api/knowledge/favorites'); setCards((await r.json()).data); }
    else { const u = cat ? '/api/knowledge?category=' + cat : '/api/knowledge'; const r = await fetch(u); setCards((await r.json()).data); }
  }
  async function loadFavs() { const r = await fetch('/api/knowledge/favorites'); setFavs((await r.json()).data); }
  async function toggle(id: string) { await fetch('/api/knowledge/favorite', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ card_id: id }) }); load(); loadFavs(); }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-xl)' }}>
        <div><h1>营养百科</h1><p style={{ color: 'var(--ink-2)', marginTop: 'var(--space-xs)' }}>每条知识标注来源，确保内容可靠</p></div>
        <button onClick={() => setShowFavs(!showFavs)} className="btn btn-sec" style={{ fontSize: '.875rem' }}>{showFavs ? '全部' : '收藏 (' + favs.length + ')'}</button>
      </div>
      {!showFavs && (
        <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-xl)' }}>
          <button onClick={() => setCat('')} className="badge" style={{ background: !cat ? 'var(--accent)' : 'var(--surface-2)', color: !cat ? '#fff' : 'var(--ink-2)', border: 'none', cursor: 'pointer' }}>全部</button>
          {CATS.map(c => (<button key={c} onClick={() => setCat(c)} className="badge" style={{ background: cat === c ? 'var(--accent)' : 'var(--surface-2)', color: cat === c ? '#fff' : 'var(--ink-2)', border: 'none', cursor: 'pointer' }}>{LABELS[c]}</button>))}
        </div>
      )}
      <div className="card">
        {cards.map((c: Record<string, unknown>) => (
          <div key={c.id as string} style={{ padding: 'var(--space-lg) 0', borderBottom: '1px solid var(--border)' }}>
            <span className="badge" style={{ marginBottom: 'var(--space-sm)' }}>{LABELS[c.category as string]}</span>
            <h3 style={{ marginBottom: 'var(--space-xs)' }}>{c.title as string}</h3>
            <p style={{ color: 'var(--ink-2)', lineHeight: 1.65 }}>{c.content as string}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--space-sm)' }}>
              <span style={{ fontSize: '.75rem', color: 'var(--ink-3)' }}>{c.source as string}</span>
              <button onClick={() => toggle(c.id as string)} style={{ fontSize: '1rem', color: (c.favorited as boolean) ? 'var(--accent)' : 'var(--ink-3)', border: 'none', background: 'none', cursor: 'pointer', fontWeight: (c.favorited as boolean) ? 700 : 400 }}>{(c.favorited as boolean) ? '★' : '☆'}</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
