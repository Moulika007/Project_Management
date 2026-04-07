import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Meetings = () => {
  const [meetings, setMeetings] = useState([]);
  const [projects, setProjects] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState('upcoming');
  const [form, setForm] = useState({ title: '', description: '', projectId: '', date: '', time: '', duration: 30, meetingLink: '', attendees: [] });
  
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'admin';

  const load = () => {
    Promise.all([api.getMeetings(), api.getProjects(), api.getContacts()])
      .then(([m, p, c]) => {
        // Sort meetings by date/time
        m.sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`));
        setMeetings(m); setProjects(p); setContacts(c);
      })
      .catch(console.error);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    if (!form.title || !form.date || !form.time) return showToast('Title, date, and time are required', 'error');
    
    try {
      if (editing) {
        await api.updateMeeting(editing.id, form);
        showToast('Meeting updated', 'success');
      } else {
        await api.createMeeting(form);
        showToast('Meeting scheduled', 'success');
      }
      setShowModal(false);
      load();
    } catch (e) { showToast(e.message, 'error'); }
  };

  const handleDel = async (id) => {
    if (!window.confirm('Cancel this meeting?')) return;
    try {
      await api.deleteMeeting(id);
      showToast('Meeting cancelled', 'success');
      load();
    } catch (e) { showToast(e.message, 'error'); }
  };

  const openNew = () => {
    setEditing(null);
    setForm({ title: '', description: '', projectId: '', date: '', time: '', duration: 30, meetingLink: '', attendees: [] });
    setShowModal(true);
  };

  const openEdit = (m) => {
    setEditing(m);
    setForm({ ...m });
    setShowModal(true);
  };

  const toggleAttendee = (contact) => {
    const isAttending = form.attendees.some(a => a.id === contact.id);
    if (isAttending) {
      setForm({ ...form, attendees: form.attendees.filter(a => a.id !== contact.id) });
    } else {
      setForm({ ...form, attendees: [...form.attendees, { id: contact.id, name: contact.name, email: contact.email, avatar: contact.avatar }] });
    }
  };

  const now = new Date();
  
  const getFilteredMeetings = () => {
    return meetings.filter(m => {
      const isPast = new Date(`${m.date}T${m.time}`) < now;
      if (filter === 'upcoming') return !isPast;
      if (filter === 'past') return isPast;
      return true; // 'all'
    });
  };

  const filtered = getFilteredMeetings();

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div className="page-title">Meetings</div>
          <div className="page-subtitle">Schedule and view team meetings</div>
        </div>
        {isAdmin && <button className="btn btn-primary" onClick={openNew}>+ Schedule Meeting</button>}
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {['upcoming', 'past', 'all'].map(s => (
          <button key={s} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter(s)}>
            {s.charAt(0).toUpperCase() + s.slice(1)} ({meetings.filter(m => {
              const isPast = new Date(`${m.date}T${m.time}`) < now;
              if (s === 'upcoming') return !isPast;
              if (s === 'past') return isPast;
              return true;
            }).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🗓️</div>
          <div className="empty-state-text">No meetings found</div>
          {isAdmin && <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={openNew}>Schedule one</button>}
        </div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          {filtered.map((m, i) => {
            const isPast = new Date(`${m.date}T${m.time}`) < now;
            const project = projects.find(p => p.id === m.projectId);
            
            return (
              <div key={m.id} style={{ 
                padding: '20px', 
                borderBottom: i < filtered.length - 1 ? '1px solid var(--border-light)' : 'none',
                display: 'flex', gap: 20, alignItems: 'flex-start',
                opacity: isPast ? 0.7 : 1
              }}>
                <div style={{ textAlign: 'center', minWidth: 80, padding: '10px', background: isPast ? '#f1f5f9' : '#eef2ff', borderRadius: 12, border: `1px solid ${isPast ? '#e2e8f0' : '#c7d2fe'}` }}>
                  <div style={{ fontSize: 13, color: isPast ? '#64748b' : '#3b82f6', fontWeight: 600, textTransform: 'uppercase' }}>
                    {new Date(`${m.date}T12:00:00`).toLocaleDateString('en-US', { month: 'short' })}
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: isPast ? '#475569' : '#1e3a8a', lineHeight: 1 }}>
                    {new Date(`${m.date}T12:00:00`).getDate()}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{m.time}</div>
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                    <div style={{ fontSize: 16, fontWeight: 600 }}>{m.title}</div>
                    {isPast ? 
                      <span className="badge badge-gray">Past</span> : 
                      <span className="badge badge-success">Upcoming</span>
                    }
                    <span className="badge badge-gray">{m.duration} min</span>
                  </div>
                  
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>{m.description || 'No description'}</div>
                  
                  <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-secondary)' }}>
                    {project && <div><span style={{ opacity: 0.7 }}>Project:</span> <span className="badge badge-gray" style={{ marginLeft: 4 }}>{project.name}</span></div>}
                    {m.meetingLink && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span style={{ opacity: 0.7 }}>Link:</span>
                        <a href={m.meetingLink} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 500 }}>Join Meeting →</a>
                      </div>
                    )}
                  </div>

                  {m.attendees && m.attendees.length > 0 && (
                    <div style={{ marginTop: 12, display: 'flex', gap: 6, alignItems: 'center' }}>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', marginRight: 4 }}>Attendees:</span>
                      {m.attendees.map(a => (
                        <div key={a.id} className="avatar" title={a.name} style={{ width: 24, height: 24, fontSize: 10, background: 'var(--primary-light)', color: 'var(--primary)' }}>
                          {a.avatar || a.name?.slice(0, 2).toUpperCase()}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {isAdmin && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-sm btn-outline" onClick={() => openEdit(m)}>Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDel(m.id)}>Cancel</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <span className="modal-title">{editing ? 'Edit Meeting' : 'Schedule Meeting'}</span>
              <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
              <div className="form-group">
                <label className="form-label">Meeting Title *</label>
                <input className="form-control" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
              </div>
              
              <div className="form-group">
                <label className="form-label">Agenda / Description</label>
                <textarea className="form-control" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>

              <div className="grid-3">
                <div className="form-group">
                  <label className="form-label">Date *</label>
                  <input type="date" className="form-control" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Time *</label>
                  <input type="time" className="form-control" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Duration (min)</label>
                  <select className="form-control" value={form.duration} onChange={e => setForm({ ...form, duration: Number(e.target.value) })}>
                    <option value={15}>15 min</option>
                    <option value={30}>30 min</option>
                    <option value={45}>45 min</option>
                    <option value={60}>60 min</option>
                    <option value={90}>90 min</option>
                    <option value={120}>2 hours</option>
                  </select>
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Related Project</label>
                  <select className="form-control" value={form.projectId} onChange={e => setForm({ ...form, projectId: e.target.value })}>
                    <option value="">None / General</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Meeting Link (Zoom, Meet, etc)</label>
                  <input className="form-control" placeholder="https://" value={form.meetingLink} onChange={e => setForm({ ...form, meetingLink: e.target.value })} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Attendees</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, maxHeight: 200, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 8, padding: 8 }}>
                  {contacts.map(c => {
                    const isSelected = form.attendees.some(a => a.id === c.id);
                    return (
                      <div key={c.id} onClick={() => toggleAttendee(c)} style={{
                        display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 6, cursor: 'pointer',
                        background: isSelected ? 'var(--primary-light)' : '#fff',
                        border: `1px solid ${isSelected ? 'var(--primary)' : 'transparent'}`,
                      }}>
                        <input type="checkbox" checked={isSelected} readOnly style={{ pointerEvents: 'none' }} />
                        <div className="avatar" style={{ width: 24, height: 24, fontSize: 10, background: 'var(--bg)' }}>{c.avatar}</div>
                        <div style={{ fontSize: 12 }}>{c.name}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave}>Save Meeting</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Meetings;
