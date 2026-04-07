import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { api } from '../utils/api';

const AVATAR_OPTIONS = ['😀','😎','🧑‍💻','👩‍💼','🧑‍🎨','👨‍🔬','🦸','🧙','🐱','🦊','🌟','🔥'];

const Settings = () => {
  const { user, updateUser } = useAuth();
  const { theme, toggle } = useTheme();
  const { showToast } = useToast();
  const [tab, setTab] = useState('profile');
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState({
    name: user?.name || '',
    department: user?.department || '',
    avatar: user?.avatar || '',
  });

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const [notifPrefs, setNotifPrefs] = useState({
    meetingsToday: true,
    dueSoon: true,
    overdue: true,
    adminUpdates: true,
  });

  const saveProfile = async () => {
    if (!profile.name.trim()) return showToast('Name cannot be empty', 'error');
    setSaving(true);
    try {
      const updated = await api.updateProfile({
        name: profile.name.trim(),
        department: profile.department,
        avatar: profile.avatar,
      });
      updateUser(updated);
      showToast('Profile updated successfully ✅', 'success');
    } catch (e) {
      showToast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async () => {
    if (!pwForm.currentPassword || !pwForm.newPassword) return showToast('All password fields required', 'error');
    if (pwForm.newPassword.length < 6) return showToast('New password must be at least 6 characters', 'error');
    if (pwForm.newPassword !== pwForm.confirmPassword) return showToast('Passwords do not match', 'error');
    setSaving(true);
    try {
      await api.updateProfile({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password changed successfully 🔒', 'success');
    } catch (e) {
      showToast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">⚙️ Settings</div>
          <div className="page-subtitle">Manage your account and preferences</div>
        </div>
      </div>

      <div className="tabs">
        {['profile', 'security', 'appearance', 'notifications'].map(t => (
          <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {{ profile: '👤 Profile', security: '🔒 Security', appearance: '🎨 Appearance', notifications: '🔔 Notifications' }[t]}
          </button>
        ))}
      </div>

      {/* ── Profile ── */}
      {tab === 'profile' && (
        <div className="card" style={{ maxWidth: 580 }}>
          <div className="card-header"><span className="card-title">Edit Profile</span></div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Avatar picker */}
            <div>
              <div className="form-label" style={{ marginBottom: 10 }}>Avatar / Emoji</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                <div className="avatar" style={{ width: 56, height: 56, fontSize: 26, background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 700 }}>
                  {profile.avatar || user?.name?.[0]}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {AVATAR_OPTIONS.map(a => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => setProfile(p => ({ ...p, avatar: a }))}
                      style={{
                        width: 36, height: 36, borderRadius: 8, fontSize: 18, cursor: 'pointer',
                        border: `2px solid ${profile.avatar === a ? 'var(--primary)' : 'var(--border)'}`,
                        background: profile.avatar === a ? 'var(--primary-light)' : 'var(--card-bg)',
                        transition: 'all 0.1s',
                      }}
                    >
                      {a}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setProfile(p => ({ ...p, avatar: user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '' }))}
                    style={{ padding: '4px 10px', borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: 'pointer', border: '1.5px solid var(--border)', background: 'var(--card-bg)', color: 'var(--text-muted)' }}
                  >
                    Initials
                  </button>
                </div>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Full Name *</label>
              <input
                className="form-control"
                value={profile.name}
                onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
                placeholder="Your full name"
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Department</label>
              <input
                className="form-control"
                value={profile.department}
                onChange={e => setProfile(p => ({ ...p, department: e.target.value }))}
                placeholder="e.g. Engineering, Design, Marketing"
              />
            </div>

            {/* Read-only fields */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 0', borderTop: '1px solid var(--border-light)' }}>
              {[
                ['Email', user?.email, 'Cannot be changed'],
                ['Role', user?.role, user?.role === 'admin' ? 'Administrator' : 'Team Member'],
              ].map(([label, val, hint]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{label}</span>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontWeight: 600 }}>{val}</span>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{hint}</div>
                  </div>
                </div>
              ))}
            </div>

            <button className="btn btn-primary" onClick={saveProfile} disabled={saving} style={{ alignSelf: 'flex-start' }}>
              {saving ? '⏳ Saving...' : '💾 Save Profile'}
            </button>
          </div>
        </div>
      )}

      {/* ── Security ── */}
      {tab === 'security' && (
        <div className="card" style={{ maxWidth: 480 }}>
          <div className="card-header"><span className="card-title">Change Password</span></div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {[
              ['currentPassword', 'Current Password', 'Enter your current password'],
              ['newPassword', 'New Password', 'Min. 6 characters'],
              ['confirmPassword', 'Confirm New Password', 'Repeat new password'],
            ].map(([key, label, placeholder]) => (
              <div className="form-group" key={key}>
                <label className="form-label">{label}</label>
                <input
                  className="form-control"
                  type="password"
                  value={pwForm[key]}
                  onChange={e => setPwForm(p => ({ ...p, [key]: e.target.value }))}
                  placeholder={placeholder}
                />
              </div>
            ))}
            <button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start', marginTop: 8 }} onClick={savePassword} disabled={saving}>
              {saving ? '⏳ Saving...' : '🔒 Update Password'}
            </button>
          </div>
        </div>
      )}

      {/* ── Appearance ── */}
      {tab === 'appearance' && (
        <div className="card" style={{ maxWidth: 560 }}>
          <div className="card-header"><span className="card-title">Appearance</span></div>
          <div className="card-body">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--border-light)' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Theme</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  Currently using <strong>{theme === 'dark' ? '🌙 Dark' : '☀️ Light'}</strong> mode
                </div>
              </div>
              <button
                onClick={toggle}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '8px 18px', borderRadius: 20, border: '1.5px solid var(--border)',
                  background: theme === 'dark' ? '#1a1d2e' : '#fff',
                  color: theme === 'dark' ? '#fff' : '#1a1d2e',
                  cursor: 'pointer', fontWeight: 600, fontSize: 13, transition: 'all 0.2s',
                }}
              >
                {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
              </button>
            </div>
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>Theme Preview</div>
              <div style={{ display: 'flex', gap: 12 }}>
                {['light', 'dark'].map(t => (
                  <div
                    key={t}
                    onClick={() => { if (theme !== t) toggle(); }}
                    style={{
                      flex: 1, padding: 16, borderRadius: 10, cursor: 'pointer',
                      background: t === 'dark' ? '#1a1d2e' : '#f0f2f9',
                      border: `2px solid ${theme === t ? 'var(--primary)' : 'transparent'}`,
                      transition: 'border 0.15s',
                    }}
                  >
                    <div style={{ width: '100%', height: 8, borderRadius: 4, background: t === 'dark' ? '#2d3561' : '#e5e7eb', marginBottom: 6 }} />
                    <div style={{ width: '70%', height: 8, borderRadius: 4, background: t === 'dark' ? '#3d4580' : '#d1d5db' }} />
                    <div style={{ marginTop: 10, fontSize: 12, fontWeight: 600, color: t === 'dark' ? '#fff' : '#1a1d2e', textAlign: 'center' }}>
                      {t === 'dark' ? '🌙 Dark' : '☀️ Light'}
                      {theme === t && <span style={{ color: 'var(--primary)', marginLeft: 6 }}>✓ Active</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Notifications ── */}
      {tab === 'notifications' && (
        <div className="card" style={{ maxWidth: 560 }}>
          <div className="card-header"><span className="card-title">Notification Preferences</span></div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {[
              { key: 'meetingsToday', label: "Today's Meetings", desc: 'Get notified about meetings scheduled for today' },
              { key: 'dueSoon', label: 'Due Soon', desc: 'Tasks due within the next 3 days' },
              { key: 'overdue', label: 'Overdue Tasks', desc: 'Tasks that have passed their due date' },
              { key: 'adminUpdates', label: 'Admin Updates', desc: 'Notifications from admin actions and broadcasts' },
            ].map(({ key, label, desc }) => (
              <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--border-light)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{label}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{desc}</div>
                </div>
                <label style={{ position: 'relative', display: 'inline-block', width: 42, height: 24, flexShrink: 0 }}>
                  <input
                    type="checkbox"
                    checked={notifPrefs[key]}
                    onChange={() => setNotifPrefs(p => ({ ...p, [key]: !p[key] }))}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute', cursor: 'pointer', inset: 0, borderRadius: 24,
                    background: notifPrefs[key] ? 'var(--primary)' : '#d1d5db',
                    transition: 'background 0.2s',
                  }}>
                    <span style={{
                      position: 'absolute', height: 18, width: 18,
                      left: notifPrefs[key] ? 21 : 3, bottom: 3,
                      background: '#fff', borderRadius: '50%', transition: 'left 0.2s',
                    }} />
                  </span>
                </label>
              </div>
            ))}
            <button
              className="btn btn-primary btn-sm"
              style={{ alignSelf: 'flex-start', marginTop: 12 }}
              onClick={() => showToast('Notification preferences saved ✅', 'success')}
            >
              Save Preferences
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
