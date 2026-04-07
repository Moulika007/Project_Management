import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const AVATAR_COLORS = [
  ['#eef0ff','#5b67f8'],['#dcfce7','#16a34a'],['#fee2e2','#dc2626'],
  ['#fef3c7','#b45309'],['#dbeafe','#1d4ed8'],['#fce7f3','#9d174d'],['#f0fdf4','#15803d'],
];
const getColor = (name) => AVATAR_COLORS[(name?.charCodeAt(0) || 0) % AVATAR_COLORS.length];

const Team = ({ onNav }) => {
  const [users, setUsers]       = useState([]);
  const [projects, setProjects] = useState([]);
  const [search, setSearch]     = useState('');

  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'admin';

  const load = () => {
    Promise.all([api.getUsers(), api.getProjects()])
      .then(([u, p]) => { setUsers(u); setProjects(p); })
      .catch(console.error);
  };

  useEffect(() => { load(); }, []);

  const delUser = async (id, name) => {
    if (!window.confirm(`Remove team member "${name}" from the entire system?`)) return;
    try { await api.deleteUser(id); showToast('Member removed', 'success'); load(); }
    catch (e) { showToast(e.message, 'error'); }
  };

  // Resolve a teamMember to a real user ID for navigation
  const resolveUserId = (member) => {
    const found = users.find(u => u.id === member.id || u.email === member.email);
    return found?.id || member.id;
  };

  const handleMessageMember = (member) => {
    const resolvedId = resolveUserId(member);
    if (onNav) onNav('messages', resolvedId);
  };

  const filteredProjects = projects.filter(p =>
    !search ||
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.teamMembers || []).some(m => m.name.toLowerCase().includes(search.toLowerCase()))
  );

  const filteredUsers = users.filter(u =>
    !search ||
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Team Organization</div>
          <div className="page-subtitle">View team members, their project allocations and work progress</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <div className="search-input" style={{ flex: 1, maxWidth: 400 }}>
          <span style={{ color: 'var(--text-muted)' }}>🔍</span>
          <input
            placeholder="Search members or projects..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: '100%' }}
          />
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🏢</div>
          <div className="empty-state-text">No projects yet</div>
          <div className="empty-state-sub">Create projects to assign team members</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {filteredProjects.map(p => (
            <div key={p.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {/* Project header */}
              <div className="card-header" style={{ background: 'var(--bg)', padding: '16px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 18 }}>📁</span>
                      <span className="card-title" style={{ margin: 0 }}>{p.name}</span>
                      <span className={`badge ${p.status === 'completed' ? 'badge-success' : p.status === 'in-progress' ? 'badge-warning' : 'badge-gray'}`}>
                        {p.status}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                      {(p.teamMembers || []).length} member{(p.teamMembers || []).length !== 1 ? 's' : ''} allocated
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: 0.5, marginBottom: 4 }}>
                      Project Progress
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'flex-end' }}>
                      <div className="progress" style={{ width: 100 }}>
                        <div className="progress-bar" style={{ width: `${p.progress}%`, background: 'var(--primary)' }} />
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)', width: 32 }}>{p.progress}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Members grid */}
              <div style={{ padding: 20 }}>
                {!(p.teamMembers || []).length ? (
                  <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 13 }}>
                    No team members assigned yet.
                  </div>
                ) : (
                  <div className="grid-3">
                    {(p.teamMembers || [])
                      .sort((a, b) => (a.role?.toLowerCase().includes('lead') ? -1 : b.role?.toLowerCase().includes('lead') ? 1 : 0))
                      .map(m => {
                        const [bg, color] = getColor(m.name);
                        const tProgress = m.progress || 0;
                        const isLead = m.role?.toLowerCase().includes('lead');
                        const isSelf = m.id === user?.id || m.email === user?.email;

                        return (
                          <div
                            key={m.id}
                            style={{
                              padding: 16,
                              border: `1px solid ${isLead ? '#e0e7ff' : 'var(--border-light)'}`,
                              borderRadius: 12,
                              background: 'var(--card-bg)',
                              position: 'relative',
                            }}
                          >
                            {isLead && (
                              <div style={{ position: 'absolute', top: -10, right: 16, background: '#f59e0b', color: '#fff', fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                                👑 Team Lead
                              </div>
                            )}

                            {/* Avatar + name */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                              <div className="avatar" style={{ width: 42, height: 42, fontSize: 14, background: bg, color, fontWeight: 700, border: isLead ? '2px solid #f59e0b' : 'none' }}>
                                {m.avatar || m.name?.slice(0, 2).toUpperCase()}
                              </div>
                              <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.2 }}>
                                  {m.name}
                                  {isSelf && <span className="badge badge-primary" style={{ fontSize: 9, marginLeft: 6, padding: '1px 5px' }}>You</span>}
                                </div>
                                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{m.role || 'Member'}</div>
                              </div>
                            </div>

                            {/* Work progress */}
                            <div style={{ background: 'var(--bg)', padding: '10px 12px', borderRadius: 8, marginBottom: 12 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 5 }}>
                                <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Work Progress</span>
                                <span style={{ fontWeight: 700, color: tProgress === 100 ? '#16a34a' : tProgress > 0 ? 'var(--primary)' : 'var(--text-muted)' }}>
                                  {tProgress}%
                                </span>
                              </div>
                              <div className="progress" style={{ height: 6 }}>
                                <div className="progress-bar" style={{ width: `${tProgress}%`, background: tProgress === 100 ? '#22c55e' : 'var(--primary)' }} />
                              </div>
                              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
                                {tProgress === 0 ? 'Not started' : tProgress === 100 ? '✅ Completed' : tProgress >= 75 ? '🔥 Almost done' : tProgress >= 50 ? '⚡ In progress' : '🚀 Getting started'}
                              </div>
                            </div>

                            {/* Message button — only for other members */}
                            {!isSelf && onNav && (
                              <button
                                className="btn btn-outline btn-sm"
                                style={{ width: '100%', justifyContent: 'center', fontSize: 12 }}
                                onClick={() => handleMessageMember(m)}
                              >
                                💬 Message {m.name.split(' ')[0]}
                              </button>
                            )}

                            {/* Admin delete */}
                            {isAdmin && !isSelf && (
                              <button
                                className="btn btn-danger btn-sm"
                                style={{ width: '100%', justifyContent: 'center', fontSize: 12, marginTop: 6 }}
                                onClick={() => delUser(resolveUserId(m), m.name)}
                              >
                                🗑️ Remove
                              </button>
                            )}
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* System Admins section */}
          {isAdmin && filteredUsers.filter(u => u.role === 'admin').length > 0 && (
            <>
              <div style={{ marginTop: 8 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12 }}>
                  System Administrators
                </div>
                <div className="grid-3">
                  {filteredUsers.filter(u => u.role === 'admin').map(u => {
                    const [bg, color] = getColor(u.name);
                    const isMe = u.id === user?.id;
                    return (
                      <div key={u.id} className="card" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div className="avatar" style={{ width: 40, height: 40, fontSize: 13, background: bg, color, fontWeight: 700 }}>{u.avatar}</div>
                        <div style={{ flex: 1, overflow: 'hidden' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div style={{ fontWeight: 600, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.name}</div>
                            {isMe && <span className="badge badge-primary" style={{ fontSize: 9, padding: '1px 4px' }}>You</span>}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{u.department || 'Management'}</div>
                        </div>
                        {!isMe && onNav && (
                          <button className="btn btn-outline btn-sm" style={{ fontSize: 11 }} onClick={() => onNav('messages', u.id)}>
                            💬
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default Team;
