import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const COLS = [
  { key: 'todo', label: 'To Do', color: '#6b7280', bg: '#f3f4f6' },
  { key: 'in-progress', label: 'In Progress', color: '#d97706', bg: '#fef3c7' },
  { key: 'review', label: 'Review', color: '#2563eb', bg: '#dbeafe' },
  { key: 'done', label: 'Done', color: '#16a34a', bg: '#dcfce7' },
];

const P_COLORS = { critical: '#9d174d', high: '#dc2626', medium: '#b45309', low: '#15803d' };
const P_BG = { critical: '#fce7f3', high: '#fee2e2', medium: '#fef3c7', low: '#dcfce7' };

const KanbanCard = ({ task, projects, users, isAdmin, onEdit, onDelete, onMove }) => {
  const proj = projects.find(p => p.id === task.projectId);
  const assignee = users.find(u => u.id === task.assigneeId);

  return (
    <div className="kanban-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: P_COLORS[task.priority], background: P_BG[task.priority], padding: '2px 8px', borderRadius: 10 }}>{task.priority}</span>
        {isAdmin && (
          <div style={{ display: 'flex', gap: 3 }}>
            <button onClick={onEdit} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: 'var(--text-muted)', padding: '2px 4px' }}>✏️</button>
            <button onClick={onDelete} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: 'var(--text-muted)', padding: '2px 4px' }}>🗑️</button>
          </div>
        )}
      </div>
      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6, lineHeight: 1.4 }}>{task.title}</div>
      {task.description && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, lineHeight: 1.5 }}>{task.description.slice(0, 70)}{task.description.length > 70 ? '…' : ''}</div>}
      {proj && <div style={{ fontSize: 11, marginBottom: 6 }}><span className="badge badge-primary" style={{ fontSize: 10 }}>{proj.name}</span></div>}
      {(task.tags || []).length > 0 && (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 8 }}>
          {task.tags.slice(0, 3).map((t, i) => <span key={i} className="badge badge-gray" style={{ fontSize: 10 }}>{t}</span>)}
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--border-light)' }}>
        {assignee ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div className="avatar" style={{ width: 22, height: 22, fontSize: 9, background: 'var(--primary-light)', color: 'var(--primary)' }}>{assignee.avatar}</div>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{assignee.name.split(' ')[0]}</span>
          </div>
        ) : <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Unassigned</span>}
        {task.dueDate && (
          <span style={{ fontSize: 10, color: new Date(task.dueDate) < new Date() && task.status !== 'done' ? 'var(--danger)' : 'var(--text-muted)' }}>
            📅 {task.dueDate}
          </span>
        )}
      </div>
      {isAdmin && (
        <div style={{ display: 'flex', gap: 4, marginTop: 8 }}>
          {COLS.filter(c => c.key !== task.status).map(c => (
            <button key={c.key} onClick={() => onMove(c.key)} style={{ flex: 1, padding: '4px 6px', fontSize: 10, background: c.bg, color: c.color, border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>
              → {c.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const Kanban = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [editTask, setEditTask] = useState(null);
  const [addCol, setAddCol] = useState(null);
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'admin';

  const load = () => Promise.all([api.getTasks(), api.getProjects(), api.getUsers()]).then(([t, p, u]) => { setTasks(t); setProjects(p); setUsers(u); });
  useEffect(() => { load(); }, []);

  const moveTask = async (task, status) => {
    try { await api.updateTask(task.id, { status }); load(); } catch (e) { showToast(e.message, 'error'); }
  };

  const deleteTask = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try { await api.deleteTask(id); showToast('Deleted', 'success'); load(); } catch (e) { showToast(e.message, 'error'); }
  };

  const QuickAdd = ({ col }) => {
    const [title, setTitle] = useState('');
    const submit = async () => {
      if (!title.trim()) return;
      try { await api.createTask({ title, status: col }); showToast('Task added!', 'success'); load(); setAddCol(null); } catch (e) { showToast(e.message, 'error'); }
    };
    return (
      <div style={{ background: '#fff', borderRadius: 8, padding: 12, marginBottom: 8, border: '1px solid var(--border)' }}>
        <input autoFocus className="form-control" value={title} onChange={e => setTitle(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()} placeholder="Task title..." style={{ marginBottom: 8 }} />
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="btn btn-sm btn-primary" onClick={submit}>Add</button>
          <button className="btn btn-sm btn-outline" onClick={() => setAddCol(null)}>Cancel</button>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Kanban Board</div>
          <div className="page-subtitle">{tasks.length} tasks across {COLS.length} columns</div>
        </div>
      </div>

      <div className="kanban-board">
        {COLS.map(col => {
          const colTasks = tasks.filter(t => t.status === col.key);
          return (
            <div key={col.key} className="kanban-col">
              <div className="kanban-col-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: col.color }} />
                  <span style={{ color: col.color }}>{col.label}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ background: col.bg, color: col.color, borderRadius: 10, padding: '1px 8px', fontSize: 11, fontWeight: 700 }}>{colTasks.length}</span>
                  {isAdmin && (
                    <button onClick={() => setAddCol(col.key)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: 'var(--text-muted)', lineHeight: 1, padding: '1px 4px', borderRadius: 4 }} title="Add task">+</button>
                  )}
                </div>
              </div>

              {addCol === col.key && <QuickAdd col={col.key} />}

              {colTasks.length === 0 && addCol !== col.key ? (
                <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)', fontSize: 12 }}>
                  No tasks here
                  {isAdmin && <div style={{ marginTop: 8 }}><button className="btn btn-sm btn-outline" onClick={() => setAddCol(col.key)}>+ Add task</button></div>}
                </div>
              ) : (
                colTasks.map(task => (
                  <KanbanCard
                    key={task.id}
                    task={task}
                    projects={projects}
                    users={users}
                    isAdmin={isAdmin}
                    onEdit={() => setEditTask(task)}
                    onDelete={() => deleteTask(task.id)}
                    onMove={(status) => moveTask(task, status)}
                  />
                ))
              )}
            </div>
          );
        })}
      </div>

      {editTask && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setEditTask(null)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">Edit Task</span>
              <button className="close-btn" onClick={() => setEditTask(null)}>×</button>
            </div>
            <div className="modal-body">
              <EditTaskForm task={editTask} projects={projects} users={users} onSave={async (form) => {
                try { await api.updateTask(editTask.id, form); showToast('Updated!', 'success'); load(); setEditTask(null); } catch (e) { showToast(e.message, 'error'); }
              }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const EditTaskForm = ({ task, projects, users, onSave }) => {
  const [form, setForm] = useState({ ...task });
  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <div>
      <div className="form-group"><label className="form-label">Title</label><input className="form-control" value={form.title} onChange={e => upd('title', e.target.value)} /></div>
      <div className="form-group"><label className="form-label">Description</label><textarea className="form-control" value={form.description} onChange={e => upd('description', e.target.value)} /></div>
      <div className="grid-2">
        <div className="form-group"><label className="form-label">Status</label>
          <select className="form-control" value={form.status} onChange={e => upd('status', e.target.value)}>
            {['todo','in-progress','review','done'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="form-group"><label className="form-label">Priority</label>
          <select className="form-control" value={form.priority} onChange={e => upd('priority', e.target.value)}>
            {['low','medium','high','critical'].map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>
      <div className="grid-2">
        <div className="form-group"><label className="form-label">Project</label>
          <select className="form-control" value={form.projectId || ''} onChange={e => upd('projectId', e.target.value || null)}>
            <option value="">None</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div className="form-group"><label className="form-label">Assignee</label>
          <select className="form-control" value={form.assigneeId || ''} onChange={e => upd('assigneeId', e.target.value || null)}>
            <option value="">Unassigned</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </div>
      </div>
      <div className="form-group"><label className="form-label">Due Date</label><input className="form-control" type="date" value={form.dueDate} onChange={e => upd('dueDate', e.target.value)} /></div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
        <button className="btn btn-primary" onClick={() => onSave(form)}>Save Changes</button>
      </div>
    </div>
  );
};

export default Kanban;
