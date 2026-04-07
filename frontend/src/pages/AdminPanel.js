import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const AdminPanel = ({ onNav }) => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [activities, setActivities] = useState([]);
  const [tab, setTab] = useState('overview');
  const [assignModal, setAssignModal] = useState(null); // user to assign
  const [assignProjectId, setAssignProjectId] = useState('');
  const [assignRole, setAssignRole] = useState('Member');
  const { user } = useAuth();
  const { showToast } = useToast();

  const load = () => {
    Promise.all([api.getStats(), api.getUsers(), api.getProjects(), api.getTasks(), api.getContacts(), api.getActivities(), api.getPendingUsers()])
      .then(([s, u, p, t, c, a, pu]) => { setStats(s); setUsers(u); setProjects(p); setTasks(t); setContacts(c); setActivities(a); setPendingUsers(pu); })
      .catch(console.error);
  };
  useEffect(() => { load(); }, [user]);

  if (user?.role !== 'admin') {
    return (
      <div className="empty-state" style={{ marginTop: 80 }}>
        <div className="empty-state-icon">🔒</div>
        <div className="empty-state-text">Admin Access Required</div>
        <div className="empty-state-sub">You need admin privileges to access this page.</div>
      </div>
    );
  }

  const delUser = async (id, name) => {
    if (!window.confirm(`Remove user "${name}"?`)) return;
    try { await api.deleteUser(id); showToast('User removed', 'success'); load(); } catch (e) { showToast(e.message, 'error'); }
  };

  const delProject = async (id, name) => {
    if (!window.confirm(`Delete project "${name}"?`)) return;
    try { await api.deleteProject(id); showToast('Project deleted', 'success'); load(); } catch (e) { showToast(e.message, 'error'); }
  };

  const delTask = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try { await api.deleteTask(id); showToast('Task deleted', 'success'); load(); } catch (e) { showToast(e.message, 'error'); }
  };

  const delContact = async (id, name) => {
    if (!window.confirm(`Delete contact "${name}"?`)) return;
    try { await api.deleteContact(id); showToast('Contact deleted', 'success'); load(); } catch (e) { showToast(e.message, 'error'); }
  };

  const TABS = ['overview', 'new members', 'users', 'projects', 'tasks', 'contacts', 'activity', 'member progress'];

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">⚙️ Admin Panel</div>
          <div className="page-subtitle">Full control over Taskora workspace</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-outline btn-sm" onClick={() => onNav('contacts')}>Manage Contacts</button>
          <button className="btn btn-primary btn-sm" onClick={load}>↻ Refresh</button>
        </div>
      </div>

      <div className="tabs" style={{ flexWrap: 'wrap' }}>
        {TABS.map(t => (
          <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)} style={{ position: 'relative' }}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
            {t === 'new members' && pendingUsers.length > 0 && (
              <span style={{ position: 'absolute', top: -4, right: -4, background: '#ef4444', color: '#fff', borderRadius: '50%', width: 16, height: 16, fontSize: 9, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{pendingUsers.length}</span>
            )}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div>
          <div className="stats-grid" style={{ marginBottom: 24 }}>
            {[
              { icon: '👥', label: 'Total Users', value: stats?.totalUsers, color: '#5b67f8', bg: '#eef0ff' },
              { icon: '📁', label: 'Total Projects', value: stats?.totalProjects, color: '#22c55e', bg: '#dcfce7' },
              { icon: '✅', label: 'Total Tasks', value: stats?.totalTasks, color: '#f59e0b', bg: '#fef3c7' },
              { icon: '📞', label: 'Contacts', value: stats?.totalContacts, color: '#3b82f6', bg: '#dbeafe' },
              { icon: '🎯', label: 'Completed Projects', value: stats?.completedProjects, color: '#ec4899', bg: '#fce7f3' },
              { icon: '⏳', label: 'Pending Tasks', value: stats?.pendingTasks, color: '#8b5cf6', bg: '#ede9fe' },
            ].map(s => (
              <div key={s.label} className="stat-card">
                <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
                <div>
                  <div className="stat-value">{s.value ?? '—'}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-header"><span className="card-title">Quick Actions</span></div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { label: '+ New Project', page: 'projects', icon: '📁' },
                  { label: '+ New Task', page: 'tasks', icon: '✅' },
                  { label: '+ Add Contact', page: 'contacts', icon: '👥' },
                  { label: '👥 Manage Team', page: 'team', icon: '🏢' },
                ].map(a => (
                  <button key={a.label} className="btn btn-outline" style={{ justifyContent: 'flex-start', fontSize: 13 }} onClick={() => onNav(a.page)}>
                    <span>{a.icon}</span> {a.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="card">
              <div className="card-header"><span className="card-title">System Info</span></div>
              <div className="card-body">
                {[
                  ['Admin User', user.name],
                  ['Role', 'Administrator'],
                  ['Email', user.email],
                  ['API Status', '● Online'],
                  ['Storage', 'In-Memory (restart resets)'],
                  ['Version', 'Taskora v1.0.0'],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-light)', fontSize: 13 }}>
                    <span style={{ color: 'var(--text-muted)' }}>{k}</span>
                    <span style={{ fontWeight: 600, color: v === '● Online' ? 'var(--success)' : 'inherit' }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">All Users ({users.length})</span>
          </div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Department</th><th>Joined</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="avatar" style={{ width: 30, height: 30, fontSize: 11, background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 700 }}>{u.avatar}</div>
                        <span style={{ fontWeight: 600 }}>{u.name} {u.id === user.id && <span style={{ fontSize: 10, color: 'var(--primary)' }}>(you)</span>}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: 12 }}>{u.email}</td>
                    <td><span className={`badge ${u.role === 'admin' ? 'badge-danger' : 'badge-gray'}`}>{u.role}</span></td>
                    <td style={{ fontSize: 12 }}>{u.department || '—'}</td>
                    <td style={{ fontSize: 12 }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td>
                      {u.id !== user.id ? (
                        <button className="btn btn-sm btn-danger" onClick={() => delUser(u.id, u.name)}>Remove</button>
                      ) : <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'projects' && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">All Projects ({projects.length})</span>
            <button className="btn btn-sm btn-primary" onClick={() => onNav('projects')}>+ New Project</button>
          </div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Name</th><th>Status</th><th>Priority</th><th>Progress</th><th>Dates</th><th>Actions</th></tr></thead>
              <tbody>
                {projects.map(p => (
                  <tr key={p.id}>
                    <td><div style={{ fontWeight: 600 }}>{p.name}</div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.description?.slice(0, 50)}</div></td>
                    <td><span className={`badge ${p.status === 'completed' ? 'badge-success' : p.status === 'in-progress' ? 'badge-warning' : 'badge-gray'}`}>{p.status}</span></td>
                    <td><span className={`badge ${p.priority === 'high' || p.priority === 'critical' ? 'badge-danger' : p.priority === 'medium' ? 'badge-warning' : 'badge-success'}`}>{p.priority}</span></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress" style={{ flex: 1, minWidth: 80 }}><div className="progress-bar" style={{ width: `${p.progress}%`, background: p.progress === 100 ? 'var(--success)' : 'var(--primary)' }} /></div>
                        <span style={{ fontSize: 12, fontWeight: 700, minWidth: 32 }}>{p.progress}%</span>
                      </div>
                    </td>
                    <td style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.startDate} → {p.endDate || '?'}</td>
                    <td><button className="btn btn-sm btn-danger" onClick={() => delProject(p.id, p.name)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'tasks' && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">All Tasks ({tasks.length})</span>
            <button className="btn btn-sm btn-primary" onClick={() => onNav('tasks')}>+ New Task</button>
          </div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Title</th><th>Status</th><th>Priority</th><th>Due Date</th><th>Actions</th></tr></thead>
              <tbody>
                {tasks.map(t => (
                  <tr key={t.id}>
                    <td><div style={{ fontWeight: 600, textDecoration: t.status === 'done' ? 'line-through' : 'none', color: t.status === 'done' ? 'var(--text-muted)' : 'inherit' }}>{t.title}</div></td>
                    <td><span className={`badge ${t.status === 'done' ? 'badge-success' : t.status === 'in-progress' ? 'badge-warning' : 'badge-gray'}`}>{t.status}</span></td>
                    <td><span className={`badge ${t.priority === 'high' || t.priority === 'critical' ? 'badge-danger' : t.priority === 'medium' ? 'badge-warning' : 'badge-success'}`}>{t.priority}</span></td>
                    <td style={{ fontSize: 12 }}>{t.dueDate || '—'}</td>
                    <td><button className="btn btn-sm btn-danger" onClick={() => delTask(t.id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'contacts' && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">All Contacts ({contacts.length})</span>
            <button className="btn btn-sm btn-primary" onClick={() => onNav('contacts')}>+ Add Contact</button>
          </div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Company</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {contacts.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>No contacts yet. Go to the Contacts page to add some.</td></tr>
                ) : contacts.map(c => (
                  <tr key={c.id}>
                    <td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><div className="avatar" style={{ width: 28, height: 28, fontSize: 10, background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 700 }}>{c.avatar}</div><span style={{ fontWeight: 600 }}>{c.name}</span></div></td>
                    <td style={{ fontSize: 12 }}>{c.email}</td>
                    <td style={{ fontSize: 12 }}>{c.company || '—'}</td>
                    <td style={{ fontSize: 12 }}>{c.role || '—'}</td>
                    <td><span className={`badge ${c.status === 'active' ? 'badge-success' : c.status === 'client' ? 'badge-info' : c.status === 'lead' ? 'badge-warning' : 'badge-gray'}`}>{c.status}</span></td>
                    <td><button className="btn btn-sm btn-danger" onClick={() => delContact(c.id, c.name)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'member progress' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {projects.length === 0 ? (
            <div className="empty-state"><div className="empty-state-text">No projects available to track member progress.</div></div>
          ) : projects.map(p => (
            <div key={p.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div className="card-header" style={{ background: '#f8fafc', padding: '16px 20px', borderBottom: '1px solid var(--border-light)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 18 }}>📁</span>
                    <span className="card-title" style={{ margin: 0 }}>{p.name}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Overall Progress:</span>
                    <div className="progress" style={{ width: 100 }}><div className="progress-bar" style={{ width: `${p.progress}%`, background: 'var(--primary)' }} /></div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)', width: 32 }}>{p.progress}%</span>
                  </div>
                </div>
              </div>
              
              <div style={{ padding: 20 }}>
                {!(p.teamMembers || []).length ? (
                  <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 13 }}>No team members assigned to this project yet.</div>
                ) : (
                  <div className="grid-2">
                    {(p.teamMembers || []).map(m => {
                      const tProgress = m.progress || 0;
                      return (
                        <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 16px', background: '#fff', border: '1px solid var(--border)', borderRadius: 8 }}>
                          <div className="avatar" style={{ width: 40, height: 40, fontSize: 13, background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 700 }}>
                            {m.avatar || m.name?.slice(0, 2).toUpperCase()}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                              <div style={{ fontWeight: 600, fontSize: 13 }}>{m.name}</div>
                              <span className="badge badge-gray" style={{ fontSize: 10 }}>{m.role || 'Member'}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              <input 
                                type="range" 
                                min="0" max="100" 
                                value={tProgress} 
                                onChange={(e) => {
                                  api.updateMemberProgress(p.id, { memberId: m.id, progress: e.target.value })
                                    .then(load).catch(err => showToast(err.message, 'error'));
                                }} 
                                style={{ flex: 1 }} 
                              />
                              <span style={{ fontSize: 12, fontWeight: 700, width: 32, textAlign: 'right', color: tProgress === 100 ? '#16a34a' : 'var(--primary)' }}>{tProgress}%</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'activity' && (
        <div className="card">
          <div className="card-header"><span className="card-title">Activity Log ({activities.length})</span></div>
          <div style={{ padding: 0 }}>
            {activities.map(a => (
              <div key={a.id} style={{ padding: '13px 20px', borderBottom: '1px solid var(--border-light)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0 }}>
                  {a.type === 'project_created' ? '📁' : a.type === 'project_deleted' ? '🗑️' : a.type === 'task_created' ? '✅' : a.type === 'user_joined' ? '👤' : a.type === 'contact_added' ? '📞' : '📌'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{a.message}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{new Date(a.createdAt).toLocaleString()}</div>
                </div>
                <span className="badge badge-gray" style={{ fontSize: 10, flexShrink: 0 }}>{a.type.replace('_', ' ')}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
