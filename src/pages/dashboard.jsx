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
  // derived groups
  const pending = tasks.filter(t => !t.completed && !(t.progress > 0 && t.total && t.progress < t.total));
  const inProgress = tasks.filter(t => !t.completed && t.progress !== undefined && t.total && t.progress < t.total);
  const completedTasks = tasks.filter(t => t.completed);

  const completionRate = tasks.length ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  const [filter, setFilter] = useState('pending'); // 'pending' | 'inprogress' | 'completed'

  const filteredTasks = filter === 'pending' ? pending : filter === 'inprogress' ? inProgress : completedTasks;

  // animated KPIs
  const [animPending, setAnimPending] = useState(0);
  const [animInProgress, setAnimInProgress] = useState(0);
  const [animCompleted, setAnimCompleted] = useState(0);
  const [animRate, setAnimRate] = useState(0);

  // confirmation modal for clearing completed
  const [confirmOpen, setConfirmOpen] = useState(false);
  // aria-live announcement text for screen readers
  const [announceText, setAnnounceText] = useState('');

  useEffect(() => {
    if (!confirmOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setConfirmOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirmOpen]);

  useEffect(()=>{
    let raf;
    const start = performance.now();
    const duration = 700;
    const from = { p: 0, i: 0, c: 0, r: 0 };
    const to = { p: pending.length, i: inProgress.length, c: completedTasks.length, r: completionRate };
    function step(now){
      const t = Math.min(1, (now - start)/duration);
      const ease = t<.5 ? 2*t*t : -1 + (4-2*t)*t;
      setAnimPending(Math.round(from.p + (to.p - from.p)*ease));
      setAnimInProgress(Math.round(from.i + (to.i - from.i)*ease));
      setAnimCompleted(Math.round(from.c + (to.c - from.c)*ease));
      setAnimRate(Math.round(from.r + (to.r - from.r)*ease));
      if (t < 1) raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return ()=> cancelAnimationFrame(raf);
  }, [pending.length, inProgress.length, completedTasks.length, completionRate]);

  return (
    <div className="dashboard">
      <div className="calendar-section">
        <Calendar view="month" />
      </div>
      {confirmOpen && (
        <div className="confirm-backdrop" onClick={() => setConfirmOpen(false)}>
          <div className="confirm-modal" onClick={(e)=>e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="confirm-title">
            <div id="confirm-title" style={{ fontSize:18, fontWeight:700 }}>Clear completed tasks?</div>
            <div style={{ marginTop:8, color:'#9ca3af' }}>This will move all completed tasks to the archive and remove them from your current list. This action can be undone from the Archive.</div>
            <div className="confirm-actions">
              <button className="small" onClick={()=>setConfirmOpen(false)}>Cancel</button>
              <button className="small primary" onClick={()=>{
                const completed = tasks.filter(t => t.completed);
                if (completed.length > 0) {
                  setArchive(prev => [...completed, ...prev]);
                  setTasks(prev => prev.filter(t => !t.completed));
                  // announce to screen readers
                  setAnnounceText(`${completed.length} task${completed.length>1 ? 's' : ''} archived`);
                  // clear the announcement after a few seconds
                  setTimeout(()=> setAnnounceText(''), 4000);
                }
                setConfirmOpen(false);
              }}>Confirm</button>
            </div>
          </div>
        </div>
      )}

      <div className="summary-section">
        {/* aria-live region for announcements (polite) */}
        <div aria-live="polite" style={{ position: 'absolute', left: -9999, top: 'auto', width: 1, height: 1, overflow: 'hidden' }}>{announceText}</div>
        <div className="summary-header">
          <div>
            <h2>Current Week</h2>
            <p className="week-range">{getWeekRange()}</p>
          </div>
          <div className="kpi-grid" role="region" aria-label="Summary statistics">
            <div className="kpi-card kpi-pending" aria-hidden>
              <div className="kpi-label">Pending Tasks</div>
              <div className="kpi-value">{animPending}</div>
            </div>
            <div className="kpi-card kpi-progress" aria-hidden>
              <div className="kpi-label">In Progress</div>
              <div className="kpi-value">{animInProgress}</div>
            </div>
            <div className="kpi-card kpi-completed" aria-hidden>
              <div className="kpi-label">Completed</div>
              <div className="kpi-value">{animCompleted}</div>
            </div>
            <div className="kpi-card kpi-rate" aria-hidden>
              <div className="kpi-label">Completion Rate</div>
              <div className="kpi-value">{animRate}%</div>
            </div>
          </div>
        </div>

        <div className="tabs-row">
          <div className="tabs">
            <button
              role="tab"
              aria-selected={filter==='pending'}
              tabIndex={0}
              className={`tab ${filter==='pending' ? 'active' : ''}`}
              onClick={()=>setFilter('pending')}
              onKeyDown={(e)=>{ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFilter('pending') } }}
            >Pending ({pending.length})</button>
            <button
              role="tab"
              aria-selected={filter==='inprogress'}
              tabIndex={0}
              className={`tab ${filter==='inprogress' ? 'active' : ''}`}
              onClick={()=>setFilter('inprogress')}
              onKeyDown={(e)=>{ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFilter('inprogress') } }}
            >In Progress ({inProgress.length})</button>
            <button
              role="tab"
              aria-selected={filter==='completed'}
              tabIndex={0}
              className={`tab ${filter==='completed' ? 'active' : ''}`}
              onClick={()=>setFilter('completed')}
              onKeyDown={(e)=>{ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFilter('completed') } }}
            >Completed ({completedTasks.length})</button>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className={`clear-ctrl ${filter === 'completed' ? 'show' : ''}`}>
              {filter === 'completed' && (
                <>
                  <button
                    className="small"
                    onClick={() => {
                      if (completedTasks.length === 0) return;
                      setConfirmOpen(true);
                    }}
                  >
                    Clear Completed
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="tab-content">
          <div key={filter} className="tab-fade-enter-active">
            <div className="task-list">
              {filteredTasks.sort((a,b)=> new Date(b.date||0) - new Date(a.date||0)).map((task) => {
                const due = task.date ? new Date(task.date) : null;
                const overdue = due && !task.completed && (due.getTime() < Date.now());
                return (
                  <div key={task.id} style={{ width: '100%', maxWidth: 900 }}>
                    <div className={`task-card ${overdue ? 'overdue' : ''}`}>
                      <div className="task-card-inner">
                        <div className="task-card-header">
                          <h4 className="task-title">{task.title}</h4>
                        </div>

                        <div style={{ marginTop: 8, display: 'flex', gap: 8, alignItems: 'center' }}>
                          <span className="badge category">{task.category}</span>
                          {task.priority && <span className={`badge priority ${task.priority.toLowerCase()}`}>{task.priority}</span>}
                          {task.categoryLabel && <span className="muted" style={{ marginLeft: 8 }}>{task.categoryLabel}</span>}
                        </div>

                        <div style={{ marginTop: 12 }}>
                          {task.progress !== undefined && task.total ? (
                            <>
                              <div className="progress-track">
                                <div className="progress-fill" style={{ width: `${(task.progress/task.total)*100}%` }} />
                              </div>
                              <div className="progress-text">{Math.round((task.progress/task.total)*100)}%</div>
                            </>
                          ) : (
                            <div className="muted">{task.date ? new Date(task.date).toLocaleString() : 'No due date'}</div>
                          )}
                        </div>

                       <div className="task-actions">
  <div className="task-actions-left">
    <button className="primary">
      {task.completed ? 'Completed' : (task.progress ? 'Continue' : 'Start Task')}
    </button>

    <button
      className="small"
      onClick={() => {
        setTasks(prev =>
          prev.map(t =>
            t.id === task.id
              ? { ...t, completed: !t.completed }
              : t
          )
        );
      }}
    >
      {task.completed ? 'Undo' : 'Done'}
    </button>
  </div>

  <button
    className="small archive-btn"
    onClick={() => {
      setArchive(prev => [task, ...prev]);
      setTasks(prev => prev.filter(t => t.id !== task.id));
    }}
  >
    Archive
  </button>
</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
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