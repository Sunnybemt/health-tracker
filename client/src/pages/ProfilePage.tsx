import { useState, useEffect } from 'react'; import { api } from '../services/api'; import { FoodLibrary } from '../components/FoodLibrary';
import { MetabolismCalc } from '../components/MetabolismCalc';

const GOALS = [['lose_fat', '减脂'], ['gain_muscle', '增肌'], ['shape', '塑形'], ['maintain', '保持']] as const;

export function ProfilePage() {
  const [g, setG] = useState('maintain'); const [cal, setCal] = useState('2000'); const [ht, setHt] = useState(''); const [tw, setTw] = useState('');
  const [idn, setIdn] = useState(''); const [age, setAge] = useState(''); const [gdr, setGdr] = useState('');
  const [wgt, setWgt] = useState<number | null>(null);
  const [metrics, setMetrics] = useState<Record<string, unknown>[]>([]);
  const [nm, setNm] = useState(''); const [nu, setNu] = useState(''); const [favs, setFavs] = useState<Record<string, unknown>[]>([]);
  const [msg, setMsg] = useState('');

  useEffect(() => { load(); }, []);
  async function load() {
    const [p, m, r] = await Promise.all([api.getProfile(), api.getMetrics(), api.getRecords(1)]); setMetrics(m.data);
    if (r.data.length > 0) setWgt(r.data[0].weight as number);
    if (p.data) { setG(p.data.goal as string); setCal(String(p.data.daily_calories)); setHt(p.data.height ? String(p.data.height) : ''); setTw(p.data.target_weight ? String(p.data.target_weight) : ''); setIdn((p.data.identity as string) || ''); setAge(p.data.age ? String(p.data.age) : ''); setGdr((p.data.gender as string) || ''); }
    try { const r = await fetch('/api/knowledge/favorites'); setFavs((await r.json()).data); } catch { }
  }
  async function saveP() { await api.saveProfile({ goal: g, daily_calories: parseInt(cal) || 2000, height: parseFloat(ht) || null, target_weight: parseFloat(tw) || null, identity: idn, age: parseInt(age) || null, gender: gdr }); setMsg('已保存'); setTimeout(() => setMsg(''), 2000); load(); }
  async function addM() { if (!nm.trim()) return; await api.addMetric({ name: nm.trim(), unit: nu.trim() || 'cm', type: 'circumference' }); setNm(''); setNu(''); load(); }

  return (
    <div>
      {msg && <p style={{ color: 'var(--success)', marginBottom: 'var(--space-md)' }}>{msg}</p>}
      <div className="g2" style={{ marginBottom: 'var(--space-xl)' }}>
        <div className="card">
          <p className="cap" style={{ marginBottom: 'var(--space-md)' }}>目标设置</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
            <div><p style={{ fontSize: '.75rem', color: 'var(--ink-2)', marginBottom: 'var(--space-xs)' }}>年龄</p><input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="25" className="input" /></div>
            <div>
              <p style={{ fontSize: '.75rem', color: 'var(--ink-2)', marginBottom: 'var(--space-xs)' }}>性别</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-sm)' }}>
                {[['male','男'],['female','女']].map(([k,v]: string[]) => (
                  <button key={k} onClick={() => setGdr(k)} style={{ padding: 'var(--space-sm)', borderRadius: 'var(--radius-sm)', border: gdr === k ? '2px solid var(--accent)' : '1px solid var(--border)', background: gdr === k ? 'rgba(0,122,255,.06)' : 'var(--surface)', cursor: 'pointer', fontSize: '.8125rem', color: gdr === k ? 'var(--accent)' : 'var(--ink-2)', fontFamily: 'inherit' }}>{v}</button>
                ))}
              </div>
            </div>
          </div>
          <div style={{ marginBottom: 'var(--space-md)' }}>
            <p style={{ fontSize: '.8125rem', color: 'var(--ink-2)', marginBottom: 'var(--space-sm)' }}>你的身份（用于个性化建议）</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-sm)' }}>
              {[['student','学生'],['office','上班族'],['other','其他']].map(([k,v]: string[]) => (
                <button key={k} onClick={() => setIdn(k)} style={{ padding: 'var(--space-sm)', borderRadius: 'var(--radius-sm)', border: idn === k ? '2px solid var(--accent)' : '1px solid var(--border)', background: idn === k ? 'rgba(0,122,255,.06)' : 'var(--surface)', cursor: 'pointer', fontSize: '.8125rem', color: idn === k ? 'var(--accent)' : 'var(--ink-2)', fontWeight: idn === k ? 600 : 400, fontFamily: 'inherit' }}>{v}</button>
              ))}
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
            {GOALS.map(([k, v]) => (
              <button key={k} onClick={() => setG(k)} style={{ padding: 'var(--space-md)', borderRadius: 'var(--radius)', border: g === k ? '2px solid var(--accent)' : '1px solid var(--border)', background: g === k ? 'rgba(0,122,255,.06)' : 'var(--surface)', cursor: 'pointer', fontSize: '.9375rem', color: g === k ? 'var(--accent)' : 'var(--ink)', fontWeight: g === k ? 600 : 400, fontFamily: 'inherit' }}>{v}</button>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
            <div><p className="cap" style={{ marginBottom: 'var(--space-xs)' }}>热量(千卡)</p><input type="number" value={cal} onChange={e => setCal(e.target.value)} className="input" /></div>
            <div><p className="cap" style={{ marginBottom: 'var(--space-xs)' }}>身高(cm)</p><input type="number" step="0.1" value={ht} onChange={e => setHt(e.target.value)} className="input" /></div>
            <div><p className="cap" style={{ marginBottom: 'var(--space-xs)' }}>目标体重(kg)</p><input type="number" step="0.1" value={tw} onChange={e => setTw(e.target.value)} className="input" /></div>
          </div>
          <button onClick={saveP} className="btn btn-pri" style={{ width: '100%' }}>保存设置</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
          <div className="card">
            <p className="cap" style={{ marginBottom: 'var(--space-sm)' }}>自定义指标</p>
            <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' }}>
              <input value={nm} onChange={e => setNm(e.target.value)} placeholder="名称" className="input" style={{ flex: 1 }} />
              <input value={nu} onChange={e => setNu(e.target.value)} placeholder="单位" className="input" style={{ width: 56 }} />
              <button onClick={addM} className="btn btn-sec" style={{ fontSize: '.8125rem' }}>添加</button>
            </div>
            {metrics.map(m => (<div key={m.id as string} className="row"><span>{m.name} ({m.unit})</span><button onClick={async () => { await api.deleteMetric(m.id as string); load(); }} className="btn btn-ghost" style={{ fontSize: '.75rem' }}>删除</button></div>))}
          </div>
          <div className="card">
            <p className="cap" style={{ marginBottom: 'var(--space-sm)' }}>收藏 ({favs.length})</p>
            {favs.length === 0 ? <p style={{ color: 'var(--ink-3)', fontSize: '.875rem' }}>去百科收藏有用的知识</p> : favs.map((f: Record<string, unknown>) => (<div key={f.id as string} className="row"><span>{f.title as string}</span></div>))}
          </div>
        </div>
      </div>
      <MetabolismCalc weight={wgt} height={parseFloat(ht) || null} age={parseInt(age) || null} gender={gdr} goal={g} />
      <div style={{ marginTop: 'var(--space-xl)' }} className="card"><FoodLibrary /></div>
    </div>
  );
}
