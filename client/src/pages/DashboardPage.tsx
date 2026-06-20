import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../services/api';

const sc = [['#e8f5e9','#2e7d32'],['#e3f2fd','#1565c0'],['#fce4ec','#c62828'],['#e8eaf6','#283593']];
const gLabels: Record<string,string> = { lose_fat:'减脂', gain_muscle:'增肌', shape:'塑形', maintain:'保持健康' };

export function DashboardPage() {
  const [records, setRecords] = useState<Record<string, unknown>[]>([]);
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [knowledge, setKnowledge] = useState<Record<string, unknown> | null>(null);
  const [sleepMsg, setSleepMsg] = useState('');

  useEffect(() => { load(); }, []);
  async function load() {
    const [r, p] = await Promise.all([api.getRecords(30), api.getProfile()]);
    setRecords(r.data.reverse()); setProfile(p.data);
    try { const k = await fetch('/api/knowledge?category=funfact'); setKnowledge(((await k.json()).data || [])[0]); } catch { }
    try { const s = await fetch('/api/sleep/analysis'); setSleepMsg((await s.json()).data?.message || ''); } catch { }
  }

  const cd = records.filter(r => r.weight).map(r => ({ date: (r.date as string).slice(5), weight: Number(r.weight) }));
  const latest = records[records.length - 1];

  // Goal progress
  const startWeight = records.length > 0 ? records[0].weight : null;
  const currentWeight = latest?.weight;
  const targetWeight = profile?.target_weight;
  const progress = startWeight && targetWeight && currentWeight
    ? Math.round(((Number(currentWeight) - Number(startWeight)) / (Number(targetWeight) - Number(startWeight))) * 100)
    : null;

  return (
    <div>
      {!latest && (
        <div className="card empty">
          <h2>欢迎使用健康管理</h2>
          <p style={{ marginTop: 'var(--space-sm)', color: 'var(--ink-2)' }}>前往「记录」录入第一条数据，开启你的健康之旅</p>
        </div>
      )}

      {/* 目标概览卡片 */}
      {profile && (
        <div className="card" style={{ marginBottom: 'var(--space-lg)', background: 'linear-gradient(135deg,#e3f2fd,#f3e5f5)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
            <div>
              <p className="cap" style={{ color: 'var(--accent)', marginBottom: 'var(--space-xs)' }}>当前目标</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--ink)' }}>{gLabels[String(profile.goal)]}</p>
              <p style={{ color: 'var(--ink-2)', marginTop: 'var(--space-xs)', fontSize: '.875rem' }}>
                每日 {profile.daily_calories} 千卡
                {profile.target_weight && <> · 目标 {profile.target_weight} kg</>}
              </p>
            </div>
            {progress !== null && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: `conic-gradient(var(--accent) ${Math.min(Math.abs(progress),100)}%, #e8e8ed 0)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: 50, height: 50, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: '.875rem', fontWeight: 700, color: 'var(--accent)' }}>{Math.abs(progress)}%</span>
                  </div>
                </div>
                <p className="cap" style={{ marginTop: 'var(--space-xs)', color: 'var(--ink-2)' }}>
                  {progress > 0 ? '已减' : progress < 0 ? '还需减' : '保持中'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 四维数据 */}
      {latest && (
        <div className="g4" style={{ marginBottom: 'var(--space-lg)' }}>
          {[
            ['体重', latest.weight, 'kg'],
            ['BMI', latest.weight && latest.height ? ((Number(latest.weight)) / ((Number(latest.height) / 100) ** 2)).toFixed(1) : '--', ''],
            ['身高', latest.height, 'cm'],
            ['睡眠', latest.sleep_hours, 'h'],
          ].map(([l, v, u]: unknown[], i: number) => (
            <div key={i} className="card" style={{ textAlign: 'center', background: sc[i][0] }}>
              <p className="stat-num" style={{ color: sc[i][1] }}>{v || '--'}</p>
              <p className="cap" style={{ color: sc[i][1], marginTop: 'var(--space-xs)', opacity: 0.8 }}>{l} {u}</p>
            </div>
          ))}
        </div>
      )}

      {/* 体重曲线 */}
      {cd.length >= 2 && (
        <div className="card" style={{ marginBottom: 'var(--space-lg)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 'var(--space-md)' }}>
            <h2>体重趋势</h2>
            <span style={{ fontSize: '.8125rem', color: 'var(--ink-3)' }}>{cd.length} 天</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={cd}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: 'var(--ink-3)' }} axisLine={false} tickLine={false} />
              <YAxis domain={['auto', 'auto']} tick={{ fontSize: 12, fill: 'var(--ink-3)' }} axisLine={false} tickLine={false} width={40} />
              <Tooltip />
              <Line type="monotone" dataKey="weight" stroke="var(--accent)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* 洞察 */}
      <div className="g2">
        {sleepMsg && <div className="card" style={{ background: '#e8eaf6' }}><p className="cap" style={{ color: '#283593', marginBottom: 'var(--space-xs)' }}>睡眠洞察</p><p style={{ color: '#283593' }}>{sleepMsg}</p></div>}
        {knowledge && <div className="card" style={{ background: '#fff3e0' }}><p className="cap" style={{ color: '#e65100', marginBottom: 'var(--space-xs)' }}>{(knowledge.title as string)}</p><p style={{ color: '#e65100' }}>{(knowledge.content as string)}</p></div>}
      </div>
    </div>
  );
}
