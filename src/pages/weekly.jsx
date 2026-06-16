import { useEffect, useState } from "react";
// Calendar removed from weekly planner to give more room for task board
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const STORAGE_KEY = "weekly-board-v1";

function generateInitialBoard() {
  const today = new Date();
  const day = today.getDay();
  const diff = today.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(today);
  monday.setDate(diff);

  return Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return {
      id: `col-${i}`,
      title: d.toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
      }),
      tasks: [
        {
          id: `t-${i}-1`,
          title: i % 2 === 0 ? "Finalize Q4 Strategy Presentation" : "Dev Sprint Review - Phase 2",
          priority: i % 3 === 0 ? "Red" : i % 3 === 1 ? "High" : "Medium",
          category: i % 2 === 0 ? "Work" : "General",
          progress: i % 2 === 0 ? 60 : 20,
        },
      ],
    };
  });
}

function isValidBoard(value) {
  if (!Array.isArray(value)) {
    return false;
  }

  return value.every((column) =>
    column && typeof column === 'object' && Array.isArray(column.tasks),
  );
}

function getWeekRange() {
  const today = new Date();
  const day = today.getDay();
  const diff = today.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(today);
  monday.setDate(diff);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  // Format like: June 15 – June 21, 2026
  const startMonth = monthNames[monday.getMonth()];
  const endMonth = monthNames[sunday.getMonth()];
  const year = sunday.getFullYear();
  if (startMonth === endMonth) {
    return `${startMonth} ${monday.getDate()} - ${sunday.getDate()}, ${year}`;
  }
  return `${startMonth} ${monday.getDate()} - ${endMonth} ${sunday.getDate()}, ${year}`;
}

function SortableTask({ task, onEdit, onDelete, onMove }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: task.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'l' || e.key === 'L') {
      onMove(task.id, -1);
      e.preventDefault();
    } else if (e.key === 'ArrowRight' || e.key === 'r' || e.key === 'R') {
      onMove(task.id, 1);
      e.preventDefault();
    }
  };

  return (
    <div ref={setNodeRef} style={style} className="card" {...attributes} {...listeners} tabIndex={0} onKeyDown={handleKeyDown}>
      <div className="card-title">{task.title}</div>
      <div className="card-meta">Priority: <span className={`pill priority-${task.priority.toLowerCase()}`}>{task.priority}</span> <span className="pill category">{task.category}</span></div>
      <div className="card-progress">
        <div className="progress-bar"><div className="progress-fill" style={{ width: `${task.progress}%` }} /></div>
        <div className="progress-text">{task.progress}% Complete</div>
      </div>
      <div className="card-actions">
        <button className="small" onClick={() => onEdit(task)}>Edit</button>
        <button className="small danger" onClick={() => onDelete(task.id)}>Delete</button>
      </div>
    </div>
  );
}

export default function WeeklyPlanner() {
  const [board, setBoard] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isValidBoard(parsed)) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return generateInitialBoard();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
    } catch {
      /* ignore storage errors */
    }
  }, [board]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  // column width slider (persisted)
  const COL_KEY = 'weekly-col-minw';
  const [colMinWidth, setColMinWidth] = useState(() => {
    try { const raw = localStorage.getItem(COL_KEY); if (raw) return Number(raw); } catch { /* ignore */ };
    return 220;
  });

  useEffect(()=>{ try { localStorage.setItem(COL_KEY, String(colMinWidth)); } catch { /* ignore */ } }, [colMinWidth]);

  // modal and form state for add/edit
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState(null);
  const [modalColId, setModalColId] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [form, setForm] = useState({ title: '', priority: 'Medium', category: '', progress: 0, hours: 0 });

  function openAddModal(colId) {
    setModalMode('add');
    setModalColId(colId);
    setEditingTaskId(null);
    setForm({ title: '', priority: 'Medium', tag: '', progress: 0, hours: 0 });
    setModalOpen(true);
  }

  function openEditModal(task, colId) {
    setModalMode('edit');
    setModalColId(colId);
    setEditingTaskId(task.id);
    setForm({ title: task.title, priority: task.priority || 'Medium', category: task.category || '', progress: task.progress || 0, hours: task.hours || 0 });
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
  }

  function handleSubmitModal(e) {
    e.preventDefault();
    if (modalMode === 'add') {
      const newTask = { id: `t-${Date.now()}`, title: form.title, priority: form.priority, category: form.category, progress: Number(form.progress || 0), hours: Number(form.hours || 0) };
      setBoard((prev) => prev.map((c) => c.id === modalColId ? { ...c, tasks: [...c.tasks, newTask] } : c));
    } else if (modalMode === 'edit') {
      setBoard((prev) => prev.map((c) => ({ ...c, tasks: c.tasks.map((t) => t.id === editingTaskId ? { ...t, title: form.title, priority: form.priority, category: form.category, progress: Number(form.progress || 0), hours: Number(form.hours || 0) } : t) })));
    }
    closeModal();
  }

  function moveTaskByKeyboard(taskId, dir) {
    const sourceIdx = board.findIndex((c) => c.tasks.some((tt) => tt.id === taskId));
    const destIdx = sourceIdx + dir;
    if (sourceIdx === -1 || destIdx < 0 || destIdx >= board.length) return;
    setBoard((prev)=>{
      const next = JSON.parse(JSON.stringify(prev));
      const taskIndex = next[sourceIdx].tasks.findIndex((tt)=>tt.id===taskId);
      const [moved] = next[sourceIdx].tasks.splice(taskIndex,1);
      next[destIdx].tasks.push(moved);
      return next;
    });
  }

  function handleDragEnd(event) {
    const { active, over } = event;
    if (!over) return;
    if (active.id === over.id) return;

    // active.id is task id, over.id may be task id or column id
    const targetColIndex = board.findIndex((c) => c.id === over.id);

    setBoard((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      // locate and remove task from source
      const sourceIdx = next.findIndex((c) => c.tasks.some((t) => t.id === active.id));
      if (sourceIdx === -1) return prev;
      const taskIdx = next[sourceIdx].tasks.findIndex((t) => t.id === active.id);
      const [moved] = next[sourceIdx].tasks.splice(taskIdx, 1);

      // if over is column id, append, otherwise insert before the over task
      if (targetColIndex !== -1) {
        next[targetColIndex].tasks.push(moved);
      } else {
        const toColIndex = next.findIndex((c) => c.tasks.some((t) => t.id === over.id));
        if (toColIndex === -1) {
          // nowhere found, append to end of first column
          next[0].tasks.push(moved);
        } else {
          const insertIdx = next[toColIndex].tasks.findIndex((t) => t.id === over.id);
          next[toColIndex].tasks.splice(insertIdx, 0, moved);
        }
      }

      return next;
    });
  }

  

  function handleDelete(taskId) {
    setBoard((prev) => prev.map((c) => ({ ...c, tasks: c.tasks.filter((t) => t.id !== taskId) })));
  }

  return (
    <div className="weekly-dashboard">
      <div className="week-header">
        <h2>Current Week</h2>
        <p className="week-range">{getWeekRange()} <span className="sync">| Sync with Calendar</span></p>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <div className="week-board">
          <div className="columns" style={{ ['--col-min-width']: `${colMinWidth}px` }}>
            {board.map((col) => (
              <div key={col.id} className="column" id={col.id}>
                <div className="column-head">{col.title}</div>
                <div className="column-body">
                  <SortableContext items={col.tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
                    {col.tasks.map((t) => (
                      <SortableTask key={t.id} task={t} onEdit={(task)=>openEditModal(task, col.id)} onDelete={handleDelete} onMove={moveTaskByKeyboard} />
                    ))}
                  </SortableContext>

                  <div className="add-slot" role="button" tabIndex={0} onClick={() => openAddModal(col.id)} onKeyDown={(evt)=>{ if(evt.key === 'Enter') openAddModal(col.id)}}>+</div>
                </div>
                <div className="column-footer" onClick={() => openAddModal(col.id)}>+ Add Task</div>
              </div>
            ))}
          </div>
        </div>
      </DndContext>
      <div className="column-slider">
        <label>Column min width: {colMinWidth}px</label>
        <input type="range" min="140" max="360" value={colMinWidth} onChange={(e)=>setColMinWidth(Number(e.target.value))} />
      </div>
      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form className="modal" onSubmit={handleSubmitModal}>
            <h3>{modalMode === 'add' ? 'Add Task' : 'Edit Task'}</h3>
            <label>
              Title
              <input value={form.title} onChange={(e)=>setForm({...form, title: e.target.value})} required />
            </label>
            <label>
              Priority
              <select value={form.priority} onChange={(e)=>setForm({...form, priority: e.target.value})}>
                <option>Red</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </label>
            <label>
              Category
              <input value={form.category} onChange={(e)=>setForm({...form, category: e.target.value})} />
            </label>
            <label>
              Progress
              <input type="number" min="0" max="100" value={form.progress} onChange={(e)=>setForm({...form, progress: e.target.value})} />
            </label>
            <label>
              Hours
              <input type="number" min="0" step="0.25" value={form.hours} onChange={(e)=>setForm({...form, hours: e.target.value})} />
            </label>
            <div className="modal-actions">
              <button type="submit" className="primary">Save</button>
              <button type="button" onClick={closeModal}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
