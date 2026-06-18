import { useMemo, useRef, useState } from 'react';

const TASK_OPTIONS = [
  { id: '', title: 'Link this note to a Weekly Planner task' },
  { id: 'learn-linked-list', title: 'Learn Linked List' },
  { id: 'binary-search-tree', title: 'Binary Search Tree' },
  { id: 'design-system-tokens', title: 'Design System Tokens' },
  { id: 'q2-performance-review', title: 'Q2 Performance Review' },
  { id: 'graph-traversal-algorithms', title: 'Graph Traversal Algorithms' },
  { id: 'read-atomic-habits', title: 'Read Atomic Habits' },
  { id: 'plan-team-offsite', title: 'Plan Team Offsite' },
];

const INITIAL_NOTES = [
  {
    id: 'note-1',
    date: '2026-06-18',
    title: 'DSA study plan',
    body: 'Revise linked list operations and solve 3 problems before the evening review.',
    linkedTaskId: 'learn-linked-list',
    linkedTaskTitle: 'Learn Linked List',
    tags: ['DSA', 'Study'],
    createdAt: '10:30 AM',
  },
  {
    id: 'note-2',
    date: '2026-06-18',
    title: 'Design tokens follow-up',
    body: 'Check color contrast for badges and align the dashboard spacing with the reference.',
    linkedTaskId: 'design-system-tokens',
    linkedTaskTitle: 'Design System Tokens',
    tags: ['Design'],
    createdAt: '2:15 PM',
  },
  {
    id: 'note-3',
    date: '2026-06-17',
    title: 'Reading reflection',
    body: 'Atomic Habits notes: make the next action obvious, attractive, easy, and satisfying.',
    linkedTaskId: 'read-atomic-habits',
    linkedTaskTitle: 'Read Atomic Habits',
    tags: ['Personal', 'Books'],
    createdAt: '8:45 PM',
  },
  {
    id: 'note-4',
    date: '2026-06-16',
    title: 'Offsite ideas',
    body: 'Collect venue options, travel constraints, and async agenda prompts for the team.',
    linkedTaskId: 'plan-team-offsite',
    linkedTaskTitle: 'Plan Team Offsite',
    tags: ['Work'],
    createdAt: '11:05 AM',
  },
];

function formatLocalIso(d = new Date()) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function formatDateLabel(iso, todayIso) {
  const date = new Date(`${iso}T00:00:00`);
  const day = date.getDate();
  const month = date.toLocaleDateString(undefined, { month: 'short' });
  if (iso === todayIso) return `Today, ${day} ${month}`;
  return `${day} ${month}`;
}

function formatPanelDate(iso) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function emptyForm() {
  return {
    title: '',
    body: '',
    linkedTaskId: '',
    tagInput: '',
  };
}

export default function NotesPage() {
  const todayIso = formatLocalIso();
  const editorRef = useRef(null);
  const titleInputRef = useRef(null);
  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showCreateAgain, setShowCreateAgain] = useState(false);

  const dates = useMemo(() => {
    const dateSet = new Set([todayIso, selectedDate, ...notes.map((note) => note.date)]);
    return Array.from(dateSet).sort((a, b) => new Date(`${b}T00:00:00`) - new Date(`${a}T00:00:00`));
  }, [notes, selectedDate, todayIso]);

  const notesForDate = notes
    .filter((note) => note.date === selectedDate)
    .sort((a, b) => b.id.localeCompare(a.id));

  const noteCounts = notes.reduce((acc, note) => {
    acc[note.date] = (acc[note.date] || 0) + 1;
    return acc;
  }, {});

  const selectedTask = TASK_OPTIONS.find((task) => task.id === form.linkedTaskId) || TASK_OPTIONS[0];

  function resetForm() {
    setForm(emptyForm());
    setEditingId(null);
  }

  function handleSave(e) {
    e.preventDefault();
    const title = form.title.trim();
    const body = form.body.trim();
    if (!title && !body) return;

    const tags = form.tagInput
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);

    const payload = {
      date: selectedDate,
      title: title || 'Untitled note',
      body,
      linkedTaskId: selectedTask.id,
      linkedTaskTitle: selectedTask.id ? selectedTask.title : '',
      tags,
    };

    if (editingId) {
      setNotes((prev) =>
        prev.map((note) =>
          note.id === editingId
            ? { ...note, ...payload }
            : note,
        ),
      );
    } else {
      setNotes((prev) => [
        {
          ...payload,
          id: `note-${Date.now()}`,
          createdAt: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
        },
        ...prev,
      ]);
    }

    resetForm();
    setShowCreateAgain(true);
  }

  function handleEdit(note) {
    setSelectedDate(note.date);
    setEditingId(note.id);
    setShowCreateAgain(false);
    setForm({
      title: note.title,
      body: note.body,
      linkedTaskId: note.linkedTaskId || '',
      tagInput: note.tags.join(', '),
    });
  }

  function handleDelete(noteId) {
    setNotes((prev) => prev.filter((note) => note.id !== noteId));
    if (editingId === noteId) resetForm();
  }

  function handleDateChange(nextDate) {
    setSelectedDate(nextDate);
    resetForm();
    setShowCreateAgain(false);
  }

  function handleCreateNoteClick() {
    resetForm();
    setShowCreateAgain(false);

    requestAnimationFrame(() => {
      editorRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
      titleInputRef.current?.focus();
    });
  }

  return (
    <div className="notes-page">
      <div className="notes-layout">
        <aside className="notes-sidebar">
          <div className="notes-panel-title">Notes Timeline</div>
          <div className="notes-date-list">
            {dates.map((iso) => (
              <button
                key={iso}
                type="button"
                className={`notes-date-item ${iso === selectedDate ? 'active' : ''}`}
                onClick={() => handleDateChange(iso)}
              >
                <span>{formatDateLabel(iso, todayIso)}</span>
                <strong>{noteCounts[iso] || 0} notes</strong>
              </button>
            ))}
          </div>
        </aside>

        <section ref={editorRef} className="notes-editor">
          <div className="notes-editor-header">
            <div>
              <h2>Daily Notes</h2>
              <p>{editingId ? 'Editing saved note' : 'Capture context for the day'}</p>
            </div>
            <input type="date" value={selectedDate} onChange={(e) => handleDateChange(e.target.value)} />
          </div>

          <form className="note-form note-form-card" onSubmit={handleSave}>
            <div className="note-form-header">
              <div>
                <p className="eyebrow">{editingId ? 'Edit Note' : 'Create Note'}</p>
                <h3>{editingId ? 'Refine your note' : 'Capture your thought'}</h3>
              </div>
              <span className="selected-date-pill">{formatPanelDate(selectedDate)}</span>
            </div>

            <div className="note-field">
              <input
                id="note-title"
                className="note-input"
                ref={titleInputRef}
                aria-label="Note title"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Add a short title - e.g. DSA study plan"
              />
            </div>

            <div className="note-field">
              <textarea
                id="note-body"
                className="note-textarea"
                aria-label="Note body"
                value={form.body}
                onChange={(e) => setForm((prev) => ({ ...prev, body: e.target.value }))}
                placeholder="Write your note here - thoughts, learnings, blockers, ideas, or daily reflections..."
              />
            </div>

            <div className="note-field">
              <select
                id="linked-task"
                className="note-select"
                aria-label="Linked task"
                value={form.linkedTaskId}
                onChange={(e) => setForm((prev) => ({ ...prev, linkedTaskId: e.target.value }))}
              >
                {TASK_OPTIONS.map((task) => (
                  <option key={task.id || 'none'} value={task.id}>{task.title}</option>
                ))}
              </select>
            </div>

            <div className="note-field">
              <input
                id="note-tags"
                className="note-input"
                aria-label="Tags"
                value={form.tagInput}
                onChange={(e) => setForm((prev) => ({ ...prev, tagInput: e.target.value }))}
                placeholder="Add tags separated by commas - e.g. DSA, Study, Work"
              />
            </div>

            <div className="note-actions">
              <button className="secondary-button" type="button" onClick={resetForm}>Clear</button>
              <button className="primary-button" type="submit">{editingId ? 'Update Note' : 'Save Note'}</button>
            </div>
          </form>

          {showCreateAgain && (
            <button className="create-another-note" type="button" onClick={handleCreateNoteClick}>
              + Create another note for this date
            </button>
          )}
        </section>

        <section className="notes-list-panel">
          <div className="notes-list-header">
            <div>
              <h3>Notes for {formatPanelDate(selectedDate)}</h3>
              <p>{notesForDate.length} saved {notesForDate.length === 1 ? 'note' : 'notes'}</p>
            </div>
            <button className="small primary" type="button" onClick={handleCreateNoteClick}>+ Create your first note</button>
          </div>

          <div className="saved-notes-list">
            {notesForDate.length === 0 ? (
                <div className="notes-empty-state">
                  <h4>No notes for this date yet</h4>
                  <p>Start a fresh note or link one to a Weekly Planner task.</p>
                <button className="primary" type="button" onClick={handleCreateNoteClick}>+ Create your first note</button>
              </div>
            ) : (
              notesForDate.map((note) => (
                <article key={note.id} className="saved-note-card">
                  <div className="saved-note-topline">
                    <h4>{note.title}</h4>
                    <span>{note.createdAt}</span>
                  </div>
                  <p>{note.body}</p>
                  <div className="saved-note-meta">
                    {note.linkedTaskTitle && <span className="linked-task-badge">{note.linkedTaskTitle}</span>}
                    {note.tags.map((tag) => <span key={tag} className="note-tag">{tag}</span>)}
                  </div>
                  <div className="saved-note-actions">
                    <button className="small" type="button" onClick={() => handleEdit(note)}>Edit</button>
                    <button className="small danger" type="button" onClick={() => handleDelete(note.id)}>Delete</button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
