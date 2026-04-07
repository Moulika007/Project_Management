import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const AVATAR_COLORS = [
  ['#eef0ff','#5b67f8'],['#dcfce7','#16a34a'],['#fee2e2','#dc2626'],
  ['#fef3c7','#b45309'],['#dbeafe','#1d4ed8'],['#fce7f3','#9d174d'],
];
const getColor = (name) => AVATAR_COLORS[(name?.charCodeAt(0) || 0) % AVATAR_COLORS.length];

const ContactModal = ({ contact, onClose, onSave }) => {
  const [form, setForm] = useState(contact || { name: '', email: '', phone: '', company: '', role: '', status: 'active', notes: '' });
  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{contact ? 'Edit Contact' : 'Add Contact'}</span>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-control" value={form.name} onChange={e => upd('name', e.target.value)} placeholder="Jane Smith" />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input className="form-control" type="email" value={form.email} onChange={e => upd('email', e.target.value)} placeholder="jane@company.com" />
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-control" value={form.phone} onChange={e => upd('phone', e.target.value)} placeholder="+1 (555) 000-0000" />
            </div>
            <div className="form-group">
              <label className="form-label">Company</label>
              <input className="form-control" value={form.company} onChange={e => upd('company', e.target.value)} placeholder="Company name" />
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Role / Title</label>
              <input className="form-control" value={form.role} onChange={e => upd('role', e.target.value)} placeholder="e.g. CEO, Developer" />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-control" value={form.status} onChange={e => upd('status', e.target.value)}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="lead">Lead</option>
                <option value="client">Client</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-control" value={form.notes} onChange={e => upd('notes', e.target.value)} placeholder="Additional notes..." />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave(form)}>{contact ? 'Save Changes' : 'Add Contact'}</button>
        </div>
      </div>
    </div>
  );
};

const STATUS_BADGE = { active: 'badge-success', inactive: 'badge-gray', lead: 'badge-warning', client: 'badge-info' };

const Contacts = () => {
  const [contacts, setContacts] = useState([]);
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState('');
  const [view, setView] = useState('grid');
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'admin';

  const load = () => api.getContacts().then(setContacts).catch(console.error);
  useEffect(() => { load(); }, []);

  const save = async (form) => {
    try {
      if (modal?.id) { await api.updateContact(modal.id, form); showToast('Contact updated!', 'success'); }
      else { await api.createContact(form); showToast('Contact added!', 'success'); }
      load(); setModal(null);
    } catch (e) { showToast(e.message, 'error'); }
  };

  const del = async (id, name) => {
    if (!window.confirm(`Delete contact "${name}"?`)) return;
    try { await api.deleteContact(id); showToast('Contact deleted', 'success'); load(); } catch (e) { showToast(e.message, 'error'); }
  };

  const filtered = contacts.filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()) || (c.company || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Contacts</div>
          <div className="page-subtitle">{contacts.length} contacts {!isAdmin && <span style={{ color: 'var(--warning)', fontSize: 11, fontWeight: 600 }}>· Admin-managed</span>}</div>
        </div>
        {isAdmin && <button className="btn btn-primary" onClick={() => setModal({})}>+ Add Contact</button>}
      </div>

      {!isAdmin && (
        <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 8, padding: '12px 16px', marginBottom: 20, fontSize: 13, color: '#92400e', display: 'flex', gap: 8, alignItems: 'center' }}>
          <span>🔒</span> Only administrators can add, edit, or delete contacts.
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center' }}>
        <div className="search-input" style={{ flex: 1, maxWidth: 360 }}>
          <span style={{ color: 'var(--text-muted)' }}>🔍</span>
          <input placeholder="Search contacts..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: '100%' }} />
        </div>
        <div style={{ display: 'flex', gap: 4, background: 'var(--bg)', padding: 4, borderRadius: 8, border: '1px solid var(--border)' }}>
          <button className={`btn btn-sm ${view === 'grid' ? 'btn-primary' : 'btn-outline'}`} style={{ border: 'none' }} onClick={() => setView('grid')}>⊞ Grid</button>
          <button className={`btn btn-sm ${view === 'list' ? 'btn-primary' : 'btn-outline'}`} style={{ border: 'none' }} onClick={() => setView('list')}>☰ List</button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">👥</div>
          <div className="empty-state-text">No contacts found</div>
          <div className="empty-state-sub">{isAdmin ? 'Add your first contact to get started' : 'No contacts have been added yet'}</div>
        </div>
      ) : view === 'grid' ? (
        <div className="grid-3">
          {filtered.map(c => {
            const [bg, color] = getColor(c.name);
            return (
              <div key={c.id} className="card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <div className="avatar" style={{ width: 44, height: 44, fontSize: 15, background: bg, color, fontWeight: 700 }}>{c.avatar}</div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, fontFamily: 'var(--font-alt)' }}>{c.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.role || '—'}</div>
                    </div>
                  </div>
                  <span className={`badge ${STATUS_BADGE[c.status] || 'badge-gray'}`} style={{ fontSize: 10 }}>{c.status}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>
                  {c.company && <div style={{ marginBottom: 4 }}>🏢 {c.company}</div>}
                  <div style={{ marginBottom: 4 }}>✉️ <a href={`mailto:${c.email}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}>{c.email}</a></div>
                  {c.phone && <div>📞 {c.phone}</div>}
                </div>
                {c.notes && <div style={{ fontSize: 11, color: 'var(--text-muted)', borderTop: '1px solid var(--border-light)', paddingTop: 10, marginTop: 10, lineHeight: 1.5 }}>{c.notes.slice(0, 80)}…</div>}
                {isAdmin && (
                  <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
                    <button className="btn btn-sm btn-outline" style={{ flex: 1 }} onClick={() => setModal(c)}>✏️ Edit</button>
                    <button className="btn btn-sm btn-danger" style={{ flex: 1 }} onClick={() => del(c.id, c.name)}>🗑️ Delete</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Contact</th><th>Company</th><th>Email</th><th>Phone</th><th>Status</th>{isAdmin && <th>Actions</th>}</tr>
              </thead>
              <tbody>
                {filtered.map(c => {
                  const [bg, color] = getColor(c.name);
                  return (
                    <tr key={c.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="avatar" style={{ width: 32, height: 32, fontSize: 12, background: bg, color, fontWeight: 700 }}>{c.avatar}</div>
                          <div>
                            <div style={{ fontWeight: 600 }}>{c.name}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.role}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontSize: 13 }}>{c.company || '—'}</td>
                      <td><a href={`mailto:${c.email}`} style={{ color: 'var(--primary)', fontSize: 13, textDecoration: 'none' }}>{c.email}</a></td>
                      <td style={{ fontSize: 13 }}>{c.phone || '—'}</td>
                      <td><span className={`badge ${STATUS_BADGE[c.status] || 'badge-gray'}`}>{c.status}</span></td>
                      {isAdmin && (
                        <td>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <button className="btn btn-sm btn-outline" style={{ padding: '3px 8px' }} onClick={() => setModal(c)}>✏️</button>
                            <button className="btn btn-sm btn-danger" style={{ padding: '3px 8px' }} onClick={() => del(c.id, c.name)}>🗑️</button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modal !== null && <ContactModal contact={modal?.id ? modal : null} onClose={() => setModal(null)} onSave={save} />}
    </div>
  );
};

export default Contacts;
