import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const STATUS_COLORS = { planning: 'badge-info', 'in-progress': 'badge-warning', completed: 'badge-success', 'on-hold': 'badge-gray' };
const PRIORITY_COLORS = { critical: 'badge-critical', high: 'badge-danger', medium: 'badge-warning', low: 'badge-success' };

const AVATAR_COLORS = [
  ['#eef0ff','#5b67f8'],['#dcfce7','#16a34a'],['#fee2e2','#dc2626'],
  ['#fef3c7','#b45309'],['#dbeafe','#1d4ed8'],['#fce7f3','#9d174d'],
];
const getColor = (name) => AVATAR_COLORS[(name?.charCodeAt(0) || 0) % AVATAR_COLORS.length];

const ProjectModal = ({ project, onClose, onSave }) => {
  const [form, setForm] = useState(project || { name: '', description: '', status: 'planning', priority: 'medium', startDate: '', endDate: '', tags: [], progress: 0, teamMembers: [] });
  const [tagInput, setTagInput] = useState('');
  const [contacts, setContacts] = useState([]);
  const [memberSearch, setMemberSearch] = useState('');
  const [showMemberDropdown, setShowMemberDropdown] = useState(false);
  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    api.getContacts().then(setContacts).catch(console.error);
  }, []);

  const addTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      upd('tags', [...(form.tags || []), tagInput.trim()]);
      setTagInput('');
    }
  };

  const selectedMembers = form.teamMembers || [];
  const selectedIds = new Set(selectedMembers.map(m => m.id));

  const filteredContacts = contacts.filter(c =>
    !selectedIds.has(c.id) &&
    (!memberSearch || c.name.toLowerCase().includes(memberSearch.toLowerCase()) || c.email.toLowerCase().includes(memberSearch.toLowerCase()))
  );

  const addMember = (contact) => {
    upd('teamMembers', [...selectedMembers, { id: contact.id, name: contact.name, email: contact.email, avatar: contact.avatar }]);
    setMemberSearch('');
    setShowMemberDropdown(false);
  };

  const removeMember = (id) => {
    upd('teamMembers', selectedMembers.filter(m => m.id !== id));
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 580 }}>
        <div className="modal-header">
          <span className="modal-title">{project ? 'Edit Project' : 'New Project'}</span>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
          <div className="form-group">
            <label className="form-label">Project Name *</label>
            <input className="form-control" value={form.name} onChange={e => upd('name', e.target.value)} placeholder="e.g. Website Redesign" />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-control" value={form.description} onChange={e => upd('description', e.target.value)} placeholder="What is this project about?" />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-control" value={form.status} onChange={e => upd('status', e.target.value)}>
                <option value="planning">Planning</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="on-hold">On Hold</option>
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
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input className="form-control" type="date" value={form.startDate} onChange={e => upd('startDate', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">End Date</label>
              <input className="form-control" type="date" value={form.endDate} onChange={e => upd('endDate', e.target.value)} />
            </div>
          </div>
          {project && (
            <div className="form-group">
              <label className="form-label">Progress ({form.progress}%)</label>
              <input type="range" min="0" max="100" value={form.progress} onChange={e => upd('progress', Number(e.target.value))} style={{ width: '100%' }} />
            </div>
          )}

          {/* Team Members Section */}
          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>👥 Team Members</span>
              <span style={{
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                color: '#fff',
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 10px',
                borderRadius: 20,
                letterSpacing: 0.3
              }}>
                {selectedMembers.length} member{selectedMembers.length !== 1 ? 's' : ''}
              </span>
            </label>

            {/* Selected Members */}
            {selectedMembers.length > 0 && (
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
                marginBottom: 12,
                padding: 12,
                background: 'var(--bg, #f8fafc)',
                borderRadius: 10,
                border: '1px solid var(--border-light, #e2e8f0)'
              }}>
                {selectedMembers.map(m => {
                  const [bg, color] = getColor(m.name);
                  return (
                    <div key={m.id} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '6px 10px 6px 6px',
                      background: '#fff',
                      borderRadius: 24,
                      border: '1px solid var(--border, #e2e8f0)',
                      fontSize: 13,
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                      transition: 'all 0.2s ease',
                    }}>
                      <div style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: bg,
                        color: color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 11,
                        fontWeight: 700,
                        flexShrink: 0
                      }}>
                        {m.avatar || m.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                      </div>
                      <div style={{ lineHeight: 1.2 }}>
                        <div style={{ fontWeight: 600, fontSize: 12 }}>{m.name}</div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted, #94a3b8)' }}>{m.email}</div>
                      </div>
                      <button
                        onClick={() => removeMember(m.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#dc2626',
                          cursor: 'pointer',
                          fontSize: 16,
                          padding: '0 2px',
                          marginLeft: 4,
                          lineHeight: 1,
                          borderRadius: '50%',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={e => { e.target.style.background = '#fee2e2'; }}
                        onMouseLeave={e => { e.target.style.background = 'none'; }}
                        title={`Remove ${m.name}`}
                      >×</button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Search / Add Members */}
            <div style={{ position: 'relative' }}>
              <input
                className="form-control"
                placeholder={contacts.length === 0 ? "No contacts available — add contacts first" : "Search contacts to add as members..."}
                value={memberSearch}
                onChange={e => { setMemberSearch(e.target.value); setShowMemberDropdown(true); }}
                onFocus={() => setShowMemberDropdown(true)}
                disabled={contacts.length === 0}
                style={{
                  paddingLeft: 36,
                }}
              />
              <span style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: 14,
                opacity: 0.5,
                pointerEvents: 'none'
              }}>🔍</span>

              {/* Dropdown */}
              {showMemberDropdown && filteredContacts.length > 0 && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  maxHeight: 200,
                  overflowY: 'auto',
                  background: '#fff',
                  border: '1px solid var(--border, #e2e8f0)',
                  borderRadius: 10,
                  boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
                  zIndex: 100,
                  marginTop: 4,
                }}>
                  {filteredContacts.map(c => {
                    const [bg, color] = getColor(c.name);
                    return (
                      <div
                        key={c.id}
                        onClick={() => addMember(c)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '10px 14px',
                          cursor: 'pointer',
                          transition: 'background 0.15s ease',
                          borderBottom: '1px solid #f1f5f9',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#f0f4ff'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = '#fff'; }}
                      >
                        <div style={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          background: bg,
                          color: color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 12,
                          fontWeight: 700,
                          flexShrink: 0
                        }}>
                          {c.avatar || c.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: 13, color: '#1e293b', display: 'flex', alignItems: 'center', gap: 6 }}>
                            {c.name}
                            <span style={{ fontSize: 9, padding: '1px 6px', borderRadius: 10, fontWeight: 700, background: c.source === 'user' ? '#dcfce7' : '#e0e7ff', color: c.source === 'user' ? '#16a34a' : '#4f46e5' }}>
                              {c.source === 'user' ? '👤 Registered' : '📋 Contact'}
                            </span>
                          </div>
                          <div style={{ fontSize: 11, color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.email}{c.role ? ` · ${c.role}` : ''}</div>
                          {c.skills?.length > 0 && (
                            <div style={{ display: 'flex', gap: 3, marginTop: 3, flexWrap: 'wrap' }}>
                              {c.skills.slice(0, 3).map(s => <span key={s} style={{ fontSize: 9, padding: '1px 5px', background: '#eef0ff', color: '#5b67f8', borderRadius: 8, fontWeight: 600 }}>{s}</span>)}
                            </div>
                          )}
                        </div>
                        <span style={{ fontSize: 18, color: '#6366f1', fontWeight: 700, flexShrink: 0 }}>+</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* No contacts message */}
              {showMemberDropdown && memberSearch && filteredContacts.length === 0 && contacts.length > 0 && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  background: '#fff',
                  border: '1px solid var(--border, #e2e8f0)',
                  borderRadius: 10,
                  boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
                  zIndex: 100,
                  marginTop: 4,
                  padding: '16px 20px',
                  textAlign: 'center',
                  color: '#94a3b8',
                  fontSize: 13,
                }}>
                  No matching contacts found
                </div>
              )}
            </div>

            {/* Email notice */}
            {selectedMembers.length > 0 && !project && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginTop: 10,
                padding: '10px 14px',
                background: 'linear-gradient(135deg, #eef0ff, #f5f3ff)',
                borderRadius: 8,
                fontSize: 12,
                color: '#4f46e5',
                border: '1px solid #e0e7ff',
              }}>
                <span style={{ fontSize: 16 }}>📧</span>
                <span>
                  <strong>{selectedMembers.length}</strong> member{selectedMembers.length !== 1 ? 's' : ''} will receive an in-app notification when you create this project.
                </span>
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Tags (press Enter)</label>
            <input className="form-control" value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={addTag} placeholder="Add a tag..." />
            <div className="tags-list">
              {(form.tags || []).map((t, i) => (
                <span key={i} className="tag">{t} <span className="tag-remove" onClick={() => upd('tags', form.tags.filter((_, j) => j !== i))}>×</span></span>
              ))}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave(form)}>
            {project ? 'Save Changes' : 'Create Project'}
          </button>
        </div>
      </div>
    </div>
  );
};

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [modal, setModal] = useState(null);
  const [filter, setFilter] = useState('all');
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'admin';

  const load = () => api.getProjects().then(setProjects).catch(console.error);
  useEffect(() => { load(); }, []);

  const save = async (form) => {
    if (!form.teamMembers || form.teamMembers.length === 0) {
      showToast('You must add at least one contact to the project.', 'error');
      return;
    }
    try {
      if (modal?.id) {
        await api.updateProject(modal.id, form);
        showToast('Project updated!', 'success');
      } else {
        const result = await api.createProject(form);
        const memberCount = form.teamMembers?.length || 0;
        if (memberCount > 0) {
          showToast(`Project created! ${memberCount} member${memberCount !== 1 ? 's' : ''} notified via email 📧`, 'success');
        } else {
          showToast('Project created!', 'success');
        }
      }
      load(); setModal(null);
    } catch (e) { showToast(e.message, 'error'); }
  };

  const del = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try { await api.deleteProject(id); showToast('Project deleted', 'success'); load(); } catch (e) { showToast(e.message, 'error'); }
  };

  const filtered = filter === 'all' ? projects : projects.filter(p => p.status === filter);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Projects</div>
          <div className="page-subtitle">{projects.length} total projects</div>
        </div>
        {isAdmin && <button className="btn btn-primary" onClick={() => setModal({})}>+ New Project</button>}
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['all', 'planning', 'in-progress', 'completed', 'on-hold'].map(s => (
          <button key={s} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter(s)}>
            {s === 'all' ? 'All' : s.replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase())}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📁</div>
          <div className="empty-state-text">No projects found</div>
          <div className="empty-state-sub">{isAdmin ? 'Create your first project to get started' : 'No projects match this filter'}</div>
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map(p => {
            const members = p.teamMembers || [];
            return (
              <div key={p.id} className="card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4, fontFamily: 'var(--font-alt)' }}>{p.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{p.description?.slice(0, 80)}{p.description?.length > 80 ? '...' : ''}</div>
                  </div>
                  {isAdmin && (
                    <div style={{ display: 'flex', gap: 4, flexShrink: 0, marginLeft: 8 }}>
                      <button className="btn btn-sm btn-outline" style={{ padding: '4px 8px' }} onClick={() => setModal(p)}>✏️</button>
                      <button className="btn btn-sm btn-danger" style={{ padding: '4px 8px' }} onClick={() => del(p.id, p.name)}>🗑️</button>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
                  <span className={`badge ${STATUS_COLORS[p.status] || 'badge-gray'}`}>{p.status}</span>
                  <span className={`badge ${PRIORITY_COLORS[p.priority] || 'badge-gray'}`}>{p.priority}</span>
                  {(p.tags || []).slice(0, 2).map((t, i) => <span key={i} className="badge badge-gray">{t}</span>)}
                </div>

                <div style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Progress</span>
                    <span style={{ fontWeight: 700, color: p.progress === 100 ? 'var(--success)' : 'var(--primary)' }}>{p.progress}%</span>
                  </div>
                  <div className="progress">
                    <div className="progress-bar" style={{ width: `${p.progress}%`, background: p.progress === 100 ? 'var(--success)' : 'var(--primary)' }} />
                  </div>
                </div>

                {/* Team Members Display */}
                {members.length > 0 && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    marginBottom: 10,
                    padding: '8px 10px',
                    background: 'var(--bg, #f8fafc)',
                    borderRadius: 8,
                    border: '1px solid var(--border-light, #f1f5f9)',
                  }}>
                    <div style={{ display: 'flex', marginRight: 4 }}>
                      {members.slice(0, 4).map((m, i) => {
                        const [bg, color] = getColor(m.name);
                        return (
                          <div key={m.id} title={m.name} style={{
                            width: 26,
                            height: 26,
                            borderRadius: '50%',
                            background: bg,
                            color: color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 10,
                            fontWeight: 700,
                            border: '2px solid #fff',
                            marginLeft: i > 0 ? -8 : 0,
                            zIndex: 4 - i,
                            position: 'relative',
                          }}>
                            {m.avatar || m.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                          </div>
                        );
                      })}
                      {members.length > 4 && (
                        <div style={{
                          width: 26,
                          height: 26,
                          borderRadius: '50%',
                          background: '#e2e8f0',
                          color: '#64748b',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 9,
                          fontWeight: 700,
                          border: '2px solid #fff',
                          marginLeft: -8,
                        }}>
                          +{members.length - 4}
                        </div>
                      )}
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
                      {members.length} member{members.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
                  <span>📅 {p.startDate || 'No start'}</span>
                  <span>🏁 {p.endDate || 'No end'}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal !== null && <ProjectModal project={modal?.id ? modal : null} onClose={() => setModal(null)} onSave={save} />}
    </div>
  );
};

export default Projects;
