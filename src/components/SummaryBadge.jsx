import { useEffect, useState } from 'react';

const DASH_KEY = 'dashboard-tasks-v1';

// helper: get start of week (Monday) for a given date
function startOfWeek(d) {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  const mon = new Date(date.setDate(diff));
  mon.setHours(0,0,0,0);
  return mon;
}

function startOfMonth(d){
  const date = new Date(d);
  const m = new Date(date.getFullYear(), date.getMonth(), 1);
  m.setHours(0,0,0,0);
  return m;
}

function parseHours(task){
  // Prefer explicit hours/duration
  if (typeof task.hours === 'number') return task.hours;
  if (typeof task.duration === 'number') return task.duration;
  // else if progress/total present, approximate as fraction * totalHours if totalHours exists
  if (typeof task.progress === 'number' && typeof task.total === 'number') return (task.progress / task.total) * (task.estimatedHours || 0);
  // fallback: if task has a numeric `timeHours` field
  if (typeof task.timeHours === 'number') return task.timeHours;
  // nothing to parse
  return 0;
}

export default function SummaryBadge(){
  const [weekHours, setWeekHours] = useState(0);
  const [monthHours, setMonthHours] = useState(0);

  useEffect(()=>{
    try{
      const raw = localStorage.getItem(DASH_KEY);
      const tasks = raw ? JSON.parse(raw) : [];
      const now = new Date();
      const weekStart = startOfWeek(now).getTime();
      const monthStart = startOfMonth(now).getTime();

      let w = 0, m = 0;
      tasks.forEach(t => {
        if (!t.date) return;
        const ttime = new Date(t.date).getTime();
        const h = parseHours(t);
        if (ttime >= weekStart) w += h;
        if (ttime >= monthStart) m += h;
      });

      // defer setState to avoid calling setState synchronously in effect
      Promise.resolve().then(() => {
        setWeekHours(Math.round(w));
        setMonthHours(Math.round(m));
      });
    }catch{
      // ignore parse errors
    }
  }, []);

  return (
    <div className="summary-badge" title={`This week: ${weekHours}h — This month: ${monthHours}h`} style={{ fontSize: 12, color: '#cbd5e1', marginLeft: 8 }}>
      <span style={{ opacity: 0.9 }}>W: {weekHours}h</span>
      <span style={{ margin: '0 6px', opacity: 0.6 }}>•</span>
      <span style={{ opacity: 0.9 }}>M: {monthHours}h</span>
    </div>
  );
}
