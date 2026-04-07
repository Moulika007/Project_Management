import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const P_COLORS = { critical: 'badge-critical', high: 'badge-danger', medium: 'badge-warning', low: 'badge-success' };
const S_COLORS  = { todo: 'badge-gray', 'in-progress': 'badge-warning', done: 'badge-success', review: 'badge-info' };
const S_NEXT    = { todo: 'in-progress', 'in-progress': 'review', review: 'done', done: 'todo' };
const S_LABEL   = { todo: 'To Do', 'in-progress': 'In Progress', review: 'Review', done: 'Done' };

// ── Task creation / edit modal (admin only) ───────────────────────────────
const TaskModal = ({ task, projects, users, onClose, onSave }) => {
  const [form, setForm] = useState(
    task || { title: '', description: '', projectId: '', assigneeId: '', status: 'todo', priority: 'medium', dueDate: '', tags: [] }
  );
  const [tagInput, setTagInput] = useState('');
  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // Only show members of the selected project
  const selectedProject = projects.find(p => p.id === form.projectId);
  const projectMembers = form.projectId
    ? (selectedProject?.teamMembers || [])
        .map(m => users.find(u => u.id === m.id || u.email === m.email))
        .filter(Boolean)
    : [];

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{task ? 'Edit Task' : 'New Task'}</span>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className="form-control" value={form.title} onChange={e => upd('title', e.target.value)} placeholder="Task title" />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-control" value={form.description} onChange={e => upd('description', e.target.value)} placeholder="Describe the task..." />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Project *</label>
              <select className="form-control" value={form.projectId || ''} onChange={e => { upd('projectId', e.target.value || ''); upd('assigneeId', ''); }}>
                <option value="">-- Select a project --</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">
                Assign To
                {form.projectId
                  ? <span style={{ color: 'var(--text-muted)', fontSize: 11 }}> (project members only)</span>
                  : <span style={{ color: 'var(--warning)', fontSize: 11 }}> (select project first)</span>}
              </label>
              <select
                className="form-control"
                value={form.assigneeId || ''}
                onChange={e => upd('assigneeId', e.target.value || '')}
                disabled={!form.projectId}
              >
                <option value="">Unassigned</option>
                {projectMembers.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
              {form.projectId && projectMembers.length === 0 && (
                <div style={{ fontSize: 11, color: 'var(--warning)', marginTop: 4 }}>No registered members in this project yet.</div>
              )}
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-control" value={form.status} onChange={e => upd('status', e.target.value)}>
                {Object.entries(S_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-control" value={form.priority} onChange={e => upd('priority', e.target.value)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Due Date</label>
            <input className="form-control" type="date" value={form.dueDate} onChange={e => upd('dueDate', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Tags (press Enter)</label>
            <input className="form-control" value={tagInput} onChange={e => setTagInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && tagInput.trim()) { e.preventDefault(); upd('tags', [...(form.tags || []), tagInput.trim()]); setTagInput(''); } }}
              placeholder="Add a tag..." />
            <div className="tags-list">
              {(form.tags || []).map((t, i) => (
                <span key={i} className="tag">{t} <span className="tag-remove" onClick={() => upd('tags', form.tags.filter((_, j) => j !== i))}>×</span></span>
              ))}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave(form)}>{task ? 'Save Changes' : 'Create Task'}</button>
        </div>
      </div>
    </div>
  );
};

// ── Due date cell ─────────────────────────────────────────────────────────
const DueCell = ({ dueDate, status }) => {
  if (!dueDate) return <span style={{ color: 'var(--text-muted)' }}>—</span>;
  const due  = new Date(dueDate);
  const now  = new Date();
  const in3  = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
  const over = due < now && status !== 'done';
  const soon = !over && due <= in3 && status !== 'done';
  return (
    <span style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
      {over && <span title="Overdue">🔴</span>}
      {soon && <span title="Due soon">⏰</span>}
      <span style={{ color: over ? 'var(--danger)' : soon ? 'var(--warning)' : 'var(--text-secondary)', fontWeight: over || soon ? 600 : 400 }}>
        {dueDate}
      </span>
    </span>
  );
};

// ── Main component ────────────────────────────────────────────────────────
const Tasks = () => {
  const [tasks, setTasks]       = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers]       = useState([]);
  const [modal, setModal]       = useState(null);
  const [filter, setFilter]     = useState('all');
  const [search, setSearch]     = useState('');
  const [projectFilter, setProjectFilter] = useState('all');

  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'admin';

  const load = () =>
    Promise.all([api.getTasks(), api.getProjects(), api.getUsers()])
      .then(([t, p, u]) => { setTasks(t); setProjects(p); setUsers(u); })
      .catch(console.error);

  useEffect(() => { load(); }, []);

  const save = async (form) => {
    try {
      if (!form.projectId) { showToast('Please select a project first', 'error'); return; }
      if (modal?.id) { await api.updateTask(modal.id, form); showToast('Task updated!', 'success'); }
      else           { await api.createTask(form);           showToast('Task created!', 'success'); }
      load(); setModal(null);
    } catch (e) { showToast(e.message, 'error'); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try { await api.deleteTask(id); showToast('Task deleted', 'success'); load(); }
    catch (e) { showToast(e.message, 'error'); }
  };

  // Mark done — members can only toggle done/todo
  const markDone = async (task) => {
    const next = task.status === 'done' ? 'todo' : 'done';
    try { await api.updateTask(task.id, { status: next }); load(); showToast(next === 'done' ? '✅ Task marked complete!' : 'Task reopened', 'success'); }
    catch (e) { showToast(e.message, 'error'); }
  };

  // Cycle status — admin only
  const cycleStatus = async (task) => {
    if (!isAdmin) return;
    const next = S_NEXT[task.status] || 'todo';
    try { await api.updateTask(task.id, { status: next }); load(); }
    catch (e) { showToast(e.message, 'error'); }
  };

  const getProject  = id => projects.find(p => p.id === id);
  const getUser     = id => users.find(u => u.id === id);

  // ── Filtered tasks ──────────────────────────────────────────────────────
  const filtered = tasks.filter(t => {
    const matchStatus  = filter === 'all' || t.status === filter;
    const matchSearch  = !search || t.title.toLowerCase().includes(search.toLowerCase());
    const matchProject = projectFilter === 'all' || t.projectId === projectFilter;
    return matchStatus && matchSearch && matchProject;
  });

  // ── Admin: group by project ─────────────────────────────────────────────
  const grouped = {};
  filtered.forEach(t => {
    const key = t.projectId || '__none__';
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(t);
  });

  // ── Stat counts ─────────────────────────────────────────────────────────
  const counts = { all: tasks.length };
  ['todo','in-progress','review','done'].forEach(s => { counts[s] = tasks.filter(t => t.status === s).length; });

  // ── Project completion % (based on tasks) ───────────────────────────────
  const projectTaskProgress = (projectId) => {
    const pts = tasks.filter(t => t.projectId === projectId);
    if (!pts.length) return null;
    const done = pts.filter(t => t.status === 'done').length;
    const inProg = pts.filter(t => t.status === 'in-progress' || t.status === 'review').length;
    return Math.round(((done * 100) + (inProg * 50)) / pts.length);
  };

  // ── Task row (shared between admin and user) ────────────────────────────
  const TaskRow = ({ t, showProject, showAssignee }) => {
    const proj     = getProject(t.projectId);
    const assignee = getUser(t.assigneeId);
    const isMyTask = t.assigneeId === user?.id;

    return (
      <tr style={{ opacity: t.status === 'done' ? 0.7 : 1 }}>
        {/* Checkbox — members: toggle done only; admin: toggle done */}
        <td>
          <input
            type="checkbox"
            checked={t.status === 'done'}
            onChange={() => markDone(t)}
            disabled={!isAdmin && t.assigneeId !== user?.id}
            style={{ cursor: (!isAdmin && t.assigneeId !== user?.id) ? 'not-allowed' : 'pointer', width: 16, height: 16, accentColor: 'var(--primary)' }}
          />
        </td>

        {/* Title */}
        <td>
          <div style={{ fontWeight: 600, textDecoration: t.status === 'done' ? 'line-through' : 'none', color: t.status === 'done' ? 'var(--text-muted)' : 'inherit' }}>
            {t.title}
          </div>
          {t.description && (
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
              {t.description.slice(0, 60)}{t.description.length > 60 ? '…' : ''}
            </div>
          )}
          {(t.tags || []).length > 0 && (
            <div style={{ display: 'flex', gap: 3, marginTop: 4, flexWrap: 'wrap' }}>
              {t.tags.slice(0, 3).map((tag, i) => (
                <span key={i} className="badge badge-gray" style={{ fontSize: 9 }}>{tag}</span>
              ))}
            </div>
          )}
        </td>

        {/* Project (admin grouped view hides this) */}
        {showProject && (
          <td>
            {proj
              ? <span className="badge badge-primary">{proj.name}</span>
              : <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>}
          </td>
        )}

        {/* Assignee */}
        {showAssignee && (
          <td>
            {assignee ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div className="avatar" style={{ width: 24, height: 24, fontSize: 10, background: 'var(--primary-light)', color: 'var(--primary)' }}>
                  {assignee.avatar}
                </div>
                <span style={{ fontSize: 12 }}>{assignee.name.split(' ')[0]}</span>
              </div>
            ) : <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>}
          </td>
        )}

        {/* Priority */}
        <td><span className={`badge ${P_COLORS[t.priority] || 'badge-gray'}`}>{t.priority}</span></td>

        {/* Status — clickable to cycle for admin only */}
        <td>
          <span
            className={`badge ${S_COLORS[t.status] || 'badge-gray'}`}
            style={{ cursor: isAdmin ? 'pointer' : 'default', userSelect: 'none' }}
            title={isAdmin ? 'Click to change status' : t.status}
            onClick={() => isAdmin && cycleStatus(t)}
          >
            {S_LABEL[t.status] || t.status}
          </span>
        </td>

        {/* Due date */}
        <td><DueCell dueDate={t.dueDate} status={t.status} /></td>

        {/* Actions — admin only */}
        {isAdmin && (
          <td>
            <div style={{ display: 'flex', gap: 4 }}>
              <button className="btn btn-sm btn-outline" style={{ padding: '3px 7px' }} onClick={() => setModal(t)}>✏️</button>
              <button className="btn btn-sm btn-danger"  style={{ padding: '3px 7px' }} onClick={() => del(t.id)}>🗑️</button>
            </div>
          </td>
        )}
      </tr>
    );
  };

  // ── ADMIN VIEW — grouped by project ────────────────────────────────────
  const AdminView = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {Object.keys(grouped).length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">✅</div>
            <div className="empty-state-text">No tasks found</div>
            <div className="empty-state-sub">Create your first task using the button above</div>
          </div>
        </div>
      ) : Object.entries(grouped).map(([projectId, projectTasks]) => {
        const proj     = getProject(projectId);
        const progress = projectTaskProgress(projectId);
        const doneCount = projectTasks.filter(t => t.status === 'done').length;

        return (
          <div key={projectId} className="card" style={{ padding: 0, overflow: 'hidden' }}>
            {/* Project header */}
            <div style={{ padding: '14px 20px', background: 'var(--bg)', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ fontSize: 18 }}>📁</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
                  {proj ? proj.name : 'No Project'}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  {projectTasks.length} task{projectTasks.length !== 1 ? 's' : ''} · {doneCount} completed
                </div>
              </div>

              {/* Task-based progress bar */}
              {progress !== null && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 180 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                      <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Task Completion</span>
                      <span style={{ fontWeight: 700, color: progress === 100 ? 'var(--success)' : 'var(--primary)' }}>{progress}%</span>
                    </div>
                    <div className="progress" style={{ height: 6 }}>
                      <div className="progress-bar" style={{ width: `${progress}%`, background: progress === 100 ? 'var(--success)' : 'var(--primary)' }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Per-member mini avatars with their progress */}
              {proj && (proj.teamMembers || []).length > 0 && (
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {proj.teamMembers.map(m => (
                    <div key={m.id} title={`${m.name}: ${m.progress || 0}%`} style={{ textAlign: 'center' }}>
                      <div className="avatar" style={{ width: 28, height: 28, fontSize: 10, background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 700, margin: '0 auto 2px' }}>
                        {m.avatar || m.name?.slice(0, 2).toUpperCase()}
                      </div>
                      <div style={{ fontSize: 9, fontWeight: 700, color: (m.progress || 0) === 100 ? 'var(--success)' : 'var(--primary)' }}>
                        {m.progress || 0}%
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Tasks table */}
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 40 }}>✓</th>
                    <th>Task</th>
                    <th>Assignee</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Due Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {projectTasks.map(t => (
                    <TaskRow key={t.id} t={t} showProject={false} showAssignee={true} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );

  // ── USER VIEW — my tasks only ───────────────────────────────────────────
  const UserView = () => {
    const myDone    = tasks.filter(t => t.status === 'done').length;
    const myTotal   = tasks.length;
    const myProgress = myTotal ? Math.round((myDone / myTotal) * 100) : 0;

    return (
      <div>
        {/* My progress summary */}
        {myTotal > 0 && (
          <div className="card" style={{ padding: '16px 20px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ fontSize: 32 }}>🎯</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>
                My Task Progress — {myDone} of {myTotal} completed
              </div>
              <div className="progress" style={{ height: 10 }}>
                <div className="progress-bar" style={{ width: `${myProgress}%`, background: myProgress === 100 ? 'var(--success)' : 'var(--primary)', transition: 'width 0.5s ease' }} />
              </div>
            </div>
            <div style={{ fontWeight: 800, fontSize: 24, color: myProgress === 100 ? 'var(--success)' : 'var(--primary)', minWidth: 52, textAlign: 'right' }}>
              {myProgress}%
            </div>
          </div>
        )}

        <div className="card" style={{ padding: 0 }}>
          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">✅</div>
              <div className="empty-state-text">{myTotal === 0 ? 'No tasks assigned yet' : 'No tasks match the filter'}</div>
              <div className="empty-state-sub">{myTotal === 0 ? 'The admin will assign tasks to you' : 'Try a different filter'}</div>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 40 }}>✓</th>
                    <th>Task</th>
                    <th>Project</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Due Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(t => (
                    <TaskRow key={t.id} t={t} showProject={true} showAssignee={false} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  };

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">{isAdmin ? 'All Tasks' : 'My Tasks'}</div>
          <div className="page-subtitle">
            {isAdmin
              ? `${tasks.length} total · ${counts.done} done · ${counts['in-progress']} in progress`
              : `${tasks.length} assigned · ${counts.done} completed`}
          </div>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setModal({})}>+ New Task</button>
        )}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="search-input" style={{ flex: 1, maxWidth: 280 }}>
          <span style={{ color: 'var(--text-muted)' }}>🔍</span>
          <input placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: '100%' }} />
        </div>

        {/* Project filter (admin only) */}
        {isAdmin && projects.length > 0 && (
          <select
            className="form-control"
            style={{ width: 'auto', minWidth: 160 }}
            value={projectFilter}
            onChange={e => setProjectFilter(e.target.value)}
          >
            <option value="all">All Projects</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        )}

        {/* Status filter */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {['all', 'todo', 'in-progress', 'review', 'done'].map(s => (
            <button
              key={s}
              className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilter(s)}
            >
              {s === 'all' ? `All (${counts.all})` : `${S_LABEL[s]} (${counts[s] || 0})`}
            </button>
          ))}
        </div>
      </div>

      {isAdmin ? <AdminView /> : <UserView />}

      {modal !== null && (
        <TaskModal
          task={modal?.id ? modal : null}
          projects={projects}
          users={users}
          onClose={() => setModal(null)}
          onSave={save}
        />
      )}
    </div>
  );
};

export default Tasks;
