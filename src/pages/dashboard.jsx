import { useEffect, useState } from "react";
import Calendar from "../components/Calendar";

const DASH_KEY = 'dashboard-tasks-v1';
const ARCHIVE_KEY = 'dashboard-archive-v1';

function relativeTime(iso) {
  if (!iso) return '';
  const then = new Date(iso).getTime();
  const now = Date.now();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
  return `${Math.floor(diff/86400)}d ago`;
}

function Dashboard() {
  const [tasks, setTasks] = useState(()=>{
    try { const raw = localStorage.getItem(DASH_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
    return [
      {
        id: 1,
        title: "Learn LinkedList",
        date: '2026-06-14T09:30:00',
        category: "DSA",
        priority: "High",
        completed: true,
        categoryLabel: "Data Structure",
      },
      {
        id: 2,
        title: "Solve 20 DSA Questions",
        date: '2026-06-10T18:15:00',
        category: "DSA",
        priority: "High",
        completed: true,
        progress: 4,
        total: 20,
        categoryLabel: 'Practice'
      },
      {
        id: 3,
        title: "Gym 5 Days",
        date: '2026-06-12T07:00:00',
        category: "Fitness",
        priority: "Medium",
        completed: true,
        progress: 2,
        total: 5,
        categoryLabel: 'Health'
      },
      {
        id: 4,
        title: "Unfinished Task",
        date: '2026-06-15T14:00:00',
        category: "Misc",
        priority: "Low",
        completed: false,
      }
    ];
  });

  const [archive, setArchive] = useState(()=>{
    try { const raw = localStorage.getItem(ARCHIVE_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
    return [];
  });

  useEffect(()=>{ try { localStorage.setItem(DASH_KEY, JSON.stringify(tasks)); } catch { /* ignore */ } }, [tasks]);
  useEffect(()=>{ try { localStorage.setItem(ARCHIVE_KEY, JSON.stringify(archive)); } catch { /* ignore */ } }, [archive]);

  const getWeekRange = () => {
    const today = new Date();
    const currentDay = today.getDay();
    const diff = today.getDate() - currentDay + (currentDay === 0 ? -6 : 1);

    const monday = new Date(today.setDate(diff));
    const sunday = new Date(today.setDate(diff + 6));

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${monday.getDate()} ${monthNames[monday.getMonth()]} - ${sunday.getDate()} ${monthNames[sunday.getMonth()]}, ${sunday.getFullYear()}`;
  };

  return (
    <div className="dashboard">
      <div className="calendar-section">
        <Calendar view="month" />
      </div>

      <div className="summary-section">
        <h2>Current Week</h2>
        <p className="week-range">{getWeekRange()} (to sync with the calendar)</p>
        <h3>Completed Tasks</h3>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}>
          <button className="small" onClick={() => {
            // move completed to archive
            const completed = tasks.filter(t => t.completed);
            if (completed.length === 0) return;
            setArchive(prev => [...completed, ...prev]);
            setTasks(prev => prev.filter(t => !t.completed));
          }}>Clear completed</button>

          <button className="small" onClick={() => {
            // show archive toggle (simple approach: open archive in-place by toggling a local state)
            const el = document.getElementById('archive-section');
            if (el) el.style.display = el.style.display === 'none' ? 'block' : 'none';
          }}>Toggle Archive</button>
        </div>

        <div className="tasks-container">
          {tasks.filter((task) => task.completed).sort((a,b)=> new Date(b.date||0) - new Date(a.date||0)).map((task) => (
            <div key={task.id} className="task-card">
              <div className="task-checkbox">
                <input type="checkbox" checked={task.completed} readOnly />
              </div>
              <div className="task-content">
                <h4 className="task-title">{task.title}</h4>
                <div className="task-meta">
                  <span className="task-category">Category: {task.category}</span>
                  {task.priority && <span className="task-priority">Priority: {task.priority}</span>}
                  {task.categoryLabel && <span className="task-category">{task.categoryLabel}</span>}
                </div>
                <div className="task-meta">
                  <span className="task-date">{task.date ? new Date(task.date).toLocaleString() : '—'}</span>
                  <span className="task-meta" style={{ marginLeft: 8 }}>{relativeTime(task.date)}</span>
                  <span className="task-status pill" style={{ marginLeft: 8 }}>{task.completed ? 'Completed' : 'Pending'}</span>
                </div>
                {task.progress !== undefined && (
                  <div className="task-progress">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ width: `${(task.progress / task.total) * 100}%` }}
                      ></div>
                    </div>
                    <span className="progress-text">Progress: {task.progress} / {task.total} Completed</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div id="archive-section" style={{ display: 'none', marginTop: 16 }}>
          <h3>Archive</h3>
          {archive.length === 0 ? <div style={{ color: '#9ca3af' }}>No archived items</div> : (
            <div className="tasks-container">
              {archive.map((a) => (
                <div key={`arch-${a.id}`} className="task-card">
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 600 }}>{a.title}</div>
                        <div style={{ fontSize: 13, color: '#9ca3af' }}>{a.categoryLabel} • {a.priority}</div>
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="small" onClick={() => {
                          // restore
                          setTasks(prev => [a, ...prev]);
                          setArchive(prev => prev.filter(x => x.id !== a.id));
                        }}>Restore</button>
                        <button className="small danger" onClick={() => setArchive(prev => prev.filter(x => x.id !== a.id))}>Delete</button>
                      </div>
                    </div>
                    <div style={{ marginTop: 8, color: '#9ca3af' }}>{a.date ? new Date(a.date).toLocaleString() : ''} • {relativeTime(a.date)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default Dashboard;