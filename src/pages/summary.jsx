import { useMemo, useState } from 'react';

const WEEKLY_KEY = 'weekly-board-v1';

function formatHours(h){ return `${Math.round(h)}hrs`; }

export default function SummaryPage(){
  const [board] = useState(()=>{
    try{ const raw = localStorage.getItem(WEEKLY_KEY); return raw ? JSON.parse(raw) : []; } catch { return []; }
  });

  // aggregate hours by category across the board
  const byCategory = useMemo(()=>{
    const map = {};
    board.forEach(col => {
      (col.tasks||[]).forEach(t => {
        const cat = t.category || 'Other';
        const h = typeof t.hours === 'number' ? t.hours : 0;
        map[cat] = (map[cat]||0) + h;
      });
    });
    return map;
  }, [board]);

  const categories = Object.keys(byCategory).sort((a,b)=> byCategory[b]-byCategory[a]);

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ color: 'white' }}>Summary</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 18, marginTop: 18 }}>
        {categories.map(cat => (
          <div key={cat} style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))', borderRadius: 12, padding: 18 }}>
            <div style={{ fontSize: 13, color: '#9ca3af' }}>{cat}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'white', marginTop: 12 }}>{formatHours(byCategory[cat])}</div>
            <div style={{ marginTop: 10, color: '#9ca3af' }}>Weekly • <span style={{ color: 'white' }}>{formatHours(byCategory[cat])}</span></div>
            <div style={{ marginTop: 6, color: '#9ca3af' }}>Monthly • <span style={{ color: 'white' }}>{formatHours(byCategory[cat]*4)}</span></div>
            <div style={{ marginTop: 12, color: '#9ca3af', fontSize: 13 }}>Last week: —</div>
          </div>
        ))}
        {categories.length === 0 && <div style={{ color: '#9ca3af' }}>No category data available. Add tasks with an `hours` field in Weekly Planner.</div>}
      </div>
    </div>
  );
}
