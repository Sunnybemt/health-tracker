import { useState } from 'react';
import { DashboardPage } from './pages/DashboardPage';
import { RecordPage } from './pages/RecordPage';
import { AiCoachPage } from './pages/AiCoachPage';
import { ExercisePage } from './pages/ExercisePage';
import { KnowledgePage } from './pages/KnowledgePage';
import { ProfilePage } from './pages/ProfilePage';

const nav = [
  { k: 'dashboard', l: '概览', C: DashboardPage },
  { k: 'record', l: '记录', C: RecordPage },
  { k: 'ai', l: 'AI 教练', C: AiCoachPage },
  { k: 'exercise', l: '运动', C: ExercisePage },
  { k: 'knowledge', l: '百科', C: KnowledgePage },
  { k: 'profile', l: '设置', C: ProfilePage },
];

export default function App() {
  const [tab, setTab] = useState('dashboard');
  const Active = nav.find(x => x.k === tab)?.C || DashboardPage;
  return (
    <div className="app">
      <aside className="side">
        <div className="side-logo">健康管理</div>
        <nav className="side-nav">
          {nav.map(x => (
            <button key={x.k} onClick={() => setTab(x.k)} className={`side-link ${tab === x.k ? 'on' : ''}`}>{x.l}</button>
          ))}
        </nav>
      </aside>
      <main className="main"><Active /></main>
    </div>
  );
}
