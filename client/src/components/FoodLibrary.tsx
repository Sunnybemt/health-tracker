import { useState, useEffect } from 'react'; import { FOOD_CATEGORIES } from '@ht/shared';

export function FoodLibrary() {
  const [foods, setFoods] = useState<Record<string, unknown>[]>([]);
  const [cat, setCat] = useState(''); const [search, setSearch] = useState('');
  useEffect(() => { load(); }, [cat, search]);
  async function load() { const p = new URLSearchParams(); if (cat) p.set('category', cat); if (search) p.set('search', search); const r = await fetch('/api/foods?' + p.toString()); setFoods((await r.json()).data); }

  return (
    <div>
      <p className="cap" style={{ marginBottom: 'var(--space-md)' }}>食物热量库</p>
      <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)', flexWrap: 'wrap' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="搜索食物..." className="input" style={{ flex: 1, minWidth: 160 }} />
        <button onClick={() => setCat('')} className="badge" style={{ background: !cat ? 'var(--accent)' : 'var(--surface-2)', color: !cat ? '#fff' : 'var(--ink-2)', border: 'none', cursor: 'pointer' }}>全部</button>
        {(FOOD_CATEGORIES as unknown as string[]).map(c => (
          <button key={c} onClick={() => setCat(c)} className="badge" style={{ background: cat === c ? 'var(--accent)' : 'var(--surface-2)', color: cat === c ? '#fff' : 'var(--ink-2)', border: 'none', cursor: 'pointer' }}>{c}</button>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
        {foods.map((f: Record<string, unknown>) => (
          <div key={f.id as string} className="row" style={{ border: 'none', padding: 'var(--space-xs) 0' }}>
            <span style={{ fontWeight: 500 }}>{f.name}<span style={{ color: 'var(--ink-3)', marginLeft: 'var(--space-xs)', fontSize: '.8125rem', fontWeight: 400 }}>{f.category}</span></span>
            <span style={{ color: 'var(--ink-2)', fontSize: '.875rem' }}>{f.calories_per_100g} 千卡</span>
          </div>
        ))}
      </div>
    </div>
  );
}
