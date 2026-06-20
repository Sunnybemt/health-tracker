import { useState, useEffect } from 'react';

interface Props {
  weight: number | null;
  height: number | null;
  age: number | null;
  gender: string;
  goal: string;
}

export function MetabolismCalc({ weight, height, age, gender, goal }: Props) {
  const [activity, setActivity] = useState('1.375');

  const w = weight || 70;
  const h = height || 170;
  const a = age || 25;
  const isMale = gender === 'male';

  // Mifflin-St Jeor
  const bmr = isMale
    ? 10 * w + 6.25 * h - 5 * a + 5
    : 10 * w + 6.25 * h - 5 * a - 161;

  const tdee = Math.round(bmr * parseFloat(activity));

  const goalLabels: Record<string, { label: string; adj: number; color: string }> = {
    lose_fat: { label: '减脂', adj: -400, color: '#e65100' },
    gain_muscle: { label: '增肌', adj: 300, color: '#1565c0' },
    shape: { label: '塑形', adj: -150, color: '#c62828' },
    maintain: { label: '保持', adj: 0, color: '#2e7d32' },
  };
  const g = goalLabels[goal] || goalLabels.maintain;
  const recommended = Math.round(tdee + g.adj);

  const activityLabels: Record<string, string> = {
    '1.2': '久坐（几乎不运动）',
    '1.375': '轻度活动（每周1-3次）',
    '1.55': '中度活动（每周3-5次）',
    '1.725': '高强度（每周6-7次）',
    '1.9': '运动员级别（每天高强度）',
  };

  return (
    <div>
      <div className="g2" style={{ marginBottom: 'var(--space-lg)' }}>
        <div className="card" style={{ background: '#e3f2fd', textAlign: 'center' }}>
          <p className="cap" style={{ color: '#1565c0' }}>基础代谢 BMR</p>
          <p className="stat-num" style={{ color: '#1565c0' }}>{Math.round(bmr)}</p>
          <p style={{ fontSize: '.8125rem', color: '#1565c0', marginTop: 'var(--space-xs)' }}>千卡/天</p>
          <p style={{ fontSize: '.75rem', color: '#1565c0', opacity: 0.7, marginTop: 4 }}>完全静止状态下的消耗</p>
        </div>
        <div className="card" style={{ background: '#e8f5e9', textAlign: 'center' }}>
          <p className="cap" style={{ color: '#2e7d32' }}>每日总消耗 TDEE</p>
          <p className="stat-num" style={{ color: '#2e7d32' }}>{tdee}</p>
          <p style={{ fontSize: '.8125rem', color: '#2e7d32', marginTop: 'var(--space-xs)' }}>千卡/天</p>
          <p style={{ fontSize: '.75rem', color: '#2e7d32', opacity: 0.7, marginTop: 4 }}>含日常活动消耗</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 'var(--space-lg)', textAlign: 'center', background: g.color + '10' }}>
        <p className="cap" style={{ color: g.color }}>推荐摄入（{g.label}目标）</p>
        <p className="stat-num" style={{ color: g.color }}>{recommended}</p>
        <p style={{ fontSize: '.8125rem', color: g.color, marginTop: 'var(--space-xs)' }}>千卡/天</p>
        <p style={{ fontSize: '.75rem', color: g.color, opacity: 0.7, marginTop: 4 }}>
          {g.adj < 0 ? `热量缺口 ${Math.abs(g.adj)} 千卡` : g.adj > 0 ? `热量盈余 +${g.adj} 千卡` : '维持当前体重'}
        </p>
      </div>

      <div className="card" style={{ marginBottom: 'var(--space-lg)' }}>
        <p className="cap" style={{ marginBottom: 'var(--space-sm)' }}>活动水平</p>
        <select value={activity} onChange={e => setActivity(e.target.value)} className="input">
          {Object.entries(activityLabels).map(([k, v]) => (
            <option key={k} value={k}>{v}（系数 {k}）</option>
          ))}
        </select>
      </div>

      <div className="card" style={{ background: '#fff3e0' }}>
        <p className="cap" style={{ color: '#e65100', marginBottom: 'var(--space-sm)' }}>注意事项</p>
        <ul style={{ fontSize: '.875rem', color: '#e65100', lineHeight: 1.8, paddingLeft: 'var(--space-lg)' }}>
          <li>BMR 为估算值，个体差异约 ±10%</li>
          <li>实际代谢随体重变化而改变——体重每降5kg请重新计算</li>
          {g.adj < 0 && <li>减脂期每日热量缺口不建议超过500千卡，否则肌肉流失风险增加</li>}
          {g.adj > 0 && <li>增肌期盈余不宜超过400千卡，超出部分主要转化为脂肪</li>}
          <li>平台期时重算TDEE——体重下降后消耗也会降低</li>
          <li>如有甲状腺等代谢疾病，请咨询医生而非依赖公式</li>
          <li>计算公式：Mifflin-St Jeor（1990），公认最准确的BMR估算公式之一</li>
        </ul>
      </div>
    </div>
  );
}
