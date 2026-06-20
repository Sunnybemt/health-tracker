import { useState, useEffect } from 'react'; import { api } from '../services/api';
function today() { return new Date().toISOString().slice(0, 10); }

export function RecordPage() {
  const [records, setRecords] = useState<Record<string, unknown>[]>([]);
  const [metrics, setMetrics] = useState<Record<string, unknown>[]>([]);
  const [w, setW] = useState(''); const [h, setH] = useState(''); const [sl, setSl] = useState('');
  const [cv, setCv] = useState<Record<string, string>>({}); const [note, setNote] = useState('');
  const [date, setDate] = useState(today()); const [food, setFood] = useState(''); const [foodR, setFoodR] = useState('');

  useEffect(() => { load(); }, []);
  async function load() { const [r, m] = await Promise.all([api.getRecords(), api.getMetrics()]); setRecords(r.data); setMetrics(m.data); }
  async function save() {
    const vals: Record<string, number> = {};
    for (const m of metrics) { const v = parseFloat(cv[m.id as string]); if (!isNaN(v)) vals[m.name as string] = v; }
    await api.addRecord({ date, weight: parseFloat(w) || null, height: parseFloat(h) || null, sleep_hours: parseFloat(sl) || null, metrics: vals, note: note || null });
    setW(''); setH(''); setSl(''); setCv({}); setNote(''); setDate(today()); load();
  }
  async function analyzeFood() {
    if (!food.trim()) return; setFoodR('分析中...');
    const r = await fetch('/api/ai/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: '我刚吃了：' + food + '。请估算总热量并做营养点评，80字以内。只输出JSON：{"reply":"回答"}' }) });
    const d = await r.json(); setFoodR((d.data?.reply as string) || '失败');
  }

  return (
    <div className="g2" style={{ gridTemplateColumns: '380px 1fr' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
        <div className="card">
          <p className="cap" style={{ marginBottom: 'var(--space-sm)' }}>日期</p>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} className="input" />
        </div>
        <div className="card">
          <p className="cap" style={{ marginBottom: 'var(--space-sm)' }}>身体数据</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-sm)' }}>
            <input type="number" step="0.1" value={w} onChange={e => setW(e.target.value)} placeholder="体重 kg" className="input" />
            <input type="number" step="0.1" value={h} onChange={e => setH(e.target.value)} placeholder="身高 cm" className="input" />
            <input type="number" step="0.1" value={sl} onChange={e => setSl(e.target.value)} placeholder="睡眠 h" className="input" />
          </div>
        </div>
        {metrics.length > 0 && (
          <div className="card"><p className="cap" style={{ marginBottom: 'var(--space-sm)' }}>更多指标</p>
            {metrics.map(m => (<input key={m.id as string} type="number" step="0.1" value={cv[m.id as string] || ''} onChange={e => setCv({ ...cv, [m.id as string]: e.target.value })} placeholder={m.name + ' (' + m.unit + ')'} className="input" style={{ marginBottom: 'var(--space-sm)' }} />))}
          </div>
        )}
        <div className="card"><p className="cap" style={{ marginBottom: 'var(--space-sm)' }}>备注</p><input value={note} onChange={e => setNote(e.target.value)} placeholder="心情、特殊情况..." className="input" /></div>
        <button onClick={save} className="btn btn-pri" style={{ padding: 'var(--space-md)' }}>保存记录</button>
        <div className="card" style={{ background: '#fff3e0' }}>
          <p style={{ fontWeight: 600, marginBottom: 'var(--space-sm)', color: '#e65100' }}>饮食记录</p>
          <textarea value={food} onChange={e => setFood(e.target.value)} placeholder="你吃了什么？米饭+红烧肉+青菜..." className="input" style={{ minHeight: 48, marginBottom: 'var(--space-sm)' }} />
          <button onClick={analyzeFood} className="btn btn-sec" style={{ width: '100%' }}>AI 估算热量</button>
          {foodR && <p style={{ marginTop: 'var(--space-sm)', color: '#e65100' }}>{foodR}</p>}
        </div>
      </div>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 'var(--space-lg)' }}>
          <h2>历史记录</h2><span style={{ fontSize: '.8125rem', color: 'var(--ink-3)' }}>{records.length} 条</span>
        </div>
        <div className="card">
          {records.length === 0 ? (
            <div className="empty"><p>还没有记录</p><p style={{ fontSize: '.875rem', marginTop: 'var(--space-xs)' }}>填写左侧表单开始</p></div>
          ) : (
            records.slice(0, 50).map(r => (
              <div key={r.id as string} className="row">
                <div><span style={{ fontWeight: 500 }}>{(r.date as string).slice(5)}</span><span style={{ color: 'var(--ink-2)', marginLeft: 'var(--space-md)', fontSize: '.875rem' }}>体重 {r.weight || '-'} kg</span><span style={{ color: 'var(--ink-2)', marginLeft: 'var(--space-sm)', fontSize: '.875rem' }}>睡眠 {r.sleep_hours || '-'} h</span></div>
                <button onClick={async () => { await api.deleteRecord(r.id as string); load(); }} className="btn btn-ghost" style={{ fontSize: '.8125rem' }}>删除</button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
