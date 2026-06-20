import { useState } from 'react'; import { EXERCISE_PARTS, EXERCISE_VIDEOS } from '@ht/shared';

export function ExercisePage() {
  const [part, setPart] = useState('abs');
  const label = EXERCISE_PARTS.find(p => p.key === part)?.label || '';
  const actions = EXERCISE_VIDEOS[part] || [];

  return (
    <div>
      <h1 style={{ marginBottom: 'var(--space-xs)' }}>运动指导</h1>
      <p style={{ color: 'var(--ink-2)', marginBottom: 'var(--space-xl)' }}>选择锻炼部位，查看动作教学，跳转 B 站看视频</p>
      <div className="g2">
        <div className="card">
          <p className="cap" style={{ marginBottom: 'var(--space-md)' }}>选择部位</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-sm)' }}>
            {EXERCISE_PARTS.map(p => (
              <button key={p.key} onClick={() => setPart(p.key)} style={{ padding: 'var(--space-md)', borderRadius: 'var(--radius)', border: part === p.key ? '2px solid var(--accent)' : '1px solid var(--border)', background: part === p.key ? 'rgba(0,122,255,.06)' : 'var(--surface)', cursor: 'pointer', fontSize: '.9375rem', color: part === p.key ? 'var(--accent)' : 'var(--ink)', fontWeight: part === p.key ? 600 : 400, fontFamily: 'inherit' }}>{p.label}</button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
          <div className="card">
            <p className="cap" style={{ marginBottom: 'var(--space-sm)' }}>{label}训练动作</p>
            {actions.map((a, i) => (<div key={i} className="row"><span style={{ fontWeight: 500 }}>{a}</span><span style={{ fontSize: '.8125rem', color: 'var(--ink-3)' }}>{i + 1}</span></div>))}
          </div>
          <a href={'https://search.bilibili.com/video?keyword=' + encodeURIComponent(label + ' 训练 新手')} target="_blank" rel="noopener" className="card" style={{ textDecoration: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 500, color: 'var(--accent)' }}>B 站查看视频教程</span><span style={{ fontSize: '.8125rem', color: 'var(--ink-3)' }}>{label}训练 →</span>
          </a>
        </div>
      </div>
    </div>
  );
}
