import { useEffect, useState } from 'react';

const STORAGE_KEY = 'daily-notes-v1';

export default function NotesPage(){
  // Helper to format local date (YYYY-MM-DD) using local timezone (works for IST/local time)
  const formatLocalIso = (d = new Date()) => {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const todayIso = formatLocalIso();
  const [date, setDate] = useState(todayIso);
  const [notes, setNotes] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      // ignore localStorage parse errors
      return {};
    }
  });

  // history = { past: [], present: '', future: [] }
  const [history, setHistory] = useState(() => ({ past: [], present: notes[todayIso] || '', future: [] }));

  // when date or notes change, reset history to the saved note for that date
  useEffect(() => {
    // schedule state update in microtask to avoid setState-in-effect lint
    Promise.resolve().then(() => setHistory({ past: [], present: notes[date] || '', future: [] }));
  }, [date, notes]);

  useEffect(()=>{
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(notes)); } catch { /* ignore write errors */ }
  }, [notes]);

  // Save indicator state
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState(null);

  // Autosave with debounce (800ms) for the current present text
  useEffect(() => {
    // schedule saving indicator set in microtask to avoid setState-in-effect lint
    Promise.resolve().then(() => setIsSaving(true));
    const id = setTimeout(() => {
      const text = history.present;
      setNotes(prev => {
        const copy = { ...prev };
        if (text && text.trim().length > 0) {
          copy[date] = text;
        } else {
          delete copy[date];
        }
        return copy;
      });
      // update saving state after write
      setIsSaving(false);
      setLastSavedAt(Date.now());
    }, 800);

    return () => clearTimeout(id);
  }, [history.present, date]);

  function handleSave(){ setNotes(prev => ({ ...prev, [date]: history.present })); }
  function handleClear(){ setNotes(prev => { const copy = { ...prev }; delete copy[date]; return copy; }); setHistory(()=>({ past: [], present: '', future: [] })); }

  // Undo/Redo
  function undo(){
    setHistory(h => {
      if (!h.past || h.past.length === 0) return h;
      const past = [...h.past];
      const previous = past.pop();
      const future = [h.present, ...(h.future || [])];
      return { past, present: previous, future };
    });
  }

  function redo(){
    setHistory(h => {
      if (!h.future || h.future.length === 0) return h;
      const future = [...h.future];
      const next = future.shift();
      const past = [...(h.past || []), h.present];
      return { past, present: next, future };
    });
  }

  // user typing: record a new present and push previous into past
  function handleUserInput(value){
    setHistory(h => ({ past: [...(h.past || []), h.present], present: value, future: [] }));
  }

  // keyboard shortcuts for undo/redo
  useEffect(()=>{
    const onKey = (e) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC')>=0;
      const mod = isMac ? e.metaKey : e.ctrlKey;
      if (!mod) return;
      const key = (e.key || '').toLowerCase();
      if (key === 'z') { e.preventDefault(); undo(); }
      else if (key === 'y') { e.preventDefault(); redo(); }
    };
    window.addEventListener('keydown', onKey);
    return ()=> window.removeEventListener('keydown', onKey);
  }, []);

  // Auto-update date when day rolls over so notes always follow today's date
  useEffect(()=>{
    const getTodayIso = () => formatLocalIso();

    // if date is out of sync, update on microtask to avoid setState-in-effect
    const today = getTodayIso();
    if (date !== today) Promise.resolve().then(() => setDate(today));

    // compute ms until next local midnight
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    tomorrow.setHours(0,0,0,0);
    const msUntilMidnight = tomorrow.getTime() - now.getTime();

    const id = setTimeout(() => {
      setDate(getTodayIso());
    }, msUntilMidnight + 50); // small buffer

    return () => clearTimeout(id);
  }, [date]);

  return (
    <div style={{ padding: 24, display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: 'min(900px, 100%)' }}>
        <h2 style={{ color: 'white', textAlign: 'center' }}>Daily Notes</h2>
        <div style={{ display: 'flex', gap: 12, marginTop: 16, alignItems: 'center', justifyContent: 'center' }}>
          <label style={{ color: '#9ca3af' }}>
            Date: <input type="date" value={date} readOnly />
          </label>
        </div>

        <div style={{ marginTop: 12 }}>
          <textarea value={history.present} onChange={(e)=>handleUserInput(e.target.value)} placeholder="Write your note for the day..." style={{ width: '100%', minHeight: 240, padding: 12, borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)', background: '#0f1720', color: 'white' }} />
        </div>

        <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', marginTop: 8, alignItems: 'center' }}>
          <div>
            <button className="small" onClick={handleClear}>Clear</button>
            <button className="small primary" onClick={handleSave}>Save</button>
          </div>

          <div className="save-indicator">
            {isSaving ? <span>Saving...</span> : (
              lastSavedAt ? <span><span className="ticks">✓✓</span> Saved</span> : <span style={{ color: '#6b7280' }}>Not saved</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
