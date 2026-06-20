import { useState, useEffect, useRef } from 'react'; import { api } from '../services/api';

export function AiCoachPage() {
  const [msgs, setMsgs] = useState<Array<{ role: string; content: string; extra?: Record<string, unknown> }>>([]);
  const [inp, setInp] = useState(''); const [loading, setLoading] = useState(false);
  const bot = useRef<HTMLDivElement>(null);

  useEffect(() => { api.aiHistory().then(r => setMsgs(r.data as typeof msgs)).catch(() => { }); }, []);
  async function send() {
    if (!inp.trim() || loading) return; const msg = inp.trim(); setInp(''); setLoading(true);
    setMsgs(p => [...p, { role: 'user', content: msg }]);
    try { const r = await api.aiChat(msg); const d = r.data as Record<string, unknown>; setMsgs(p => [...p, { role: 'ai', content: (d.reply as string) || '', extra: d }]); }
    catch (e) { setMsgs(p => [...p, { role: 'ai', content: '出错：' + (e as Error).message }]); }
    finally { setLoading(false); setTimeout(() => bot.current?.scrollIntoView({ behavior: 'smooth' }), 100); }
  }

  return (
    <div>
      <div style={{ maxWidth: 680, margin: '0 auto' }}>
        <div style={{ minHeight: 380, maxHeight: 500, overflowY: 'auto', marginBottom: 'var(--space-lg)', display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
          {msgs.length === 0 && (
            <div className="empty">
              <h2>你的私人营养师</h2>
              <p style={{ color: 'var(--ink-2)', marginTop: 'var(--space-xs)' }}>告诉我你的情况和目标</p>
              <div style={{ display: 'flex', gap: 'var(--space-sm)', justifyContent: 'center', marginTop: 'var(--space-xl)', flexWrap: 'wrap' }}>
                {['薯片有什么健康替代？', '晚上饿了吃什么？', '睡不够会不会胖？'].map((q, i) => (
                  <button key={i} onClick={() => { setInp(q); }} className="btn btn-sec" style={{ fontSize: '.875rem' }}>{q}</button>
                ))}
              </div>
            </div>
          )}
          {msgs.map((m, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: m.role === 'user' ? 'row-reverse' : 'row', gap: 'var(--space-sm)', alignItems: 'flex-start' }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: m.role === 'user' ? 'var(--accent)' : '#e8e8ed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0, color: m.role === 'user' ? '#fff' : 'var(--ink-2)' }}>{m.role === 'user' ? '我' : 'AI'}</div>
              <div className={m.role === 'user' ? 'msg-u' : 'msg-a'}>
                <p style={{ whiteSpace: 'pre-wrap' }}>{m.content}</p>
                {m.extra && m.role === 'ai' && (
                  <div style={{ marginTop: 'var(--space-sm)', paddingTop: 'var(--space-sm)', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 4, fontSize: '.875rem' }}>
                    {(m.extra.foodSwap as Record<string, unknown>) && <div style={{ background: '#fff', padding: 'var(--space-sm)', borderRadius: 'var(--radius-sm)' }}><b>替换：</b>{(m.extra.foodSwap as Record<string, unknown>).original} → {(m.extra.foodSwap as Record<string, unknown>).alternative}</div>}
                    {(m.extra.exercise as Record<string, unknown>) && <div><b>运动：</b>{((m.extra.exercise as Record<string, unknown>).plan as Array<Record<string, string>>)?.map(e => e.name + ' ' + e.sets + '×' + e.reps).join(' · ')}</div>}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && <div style={{ display: 'flex', gap: 'var(--space-sm)' }}><div style={{ width: 28, height: 28, borderRadius: '50%', background: '#e8e8ed' }} /><div className="msg-a">思考中...</div></div>}
          <div ref={bot} />
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
          <input value={inp} onChange={e => setInp(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder="输入你的问题..." className="input" style={{ flex: 1, borderRadius: 'var(--radius-lg)' }} />
          <button onClick={send} disabled={loading} className="btn btn-pri" style={{ borderRadius: 'var(--radius-lg)' }}>发送</button>
        </div>
      </div>
    </div>
  );
}
