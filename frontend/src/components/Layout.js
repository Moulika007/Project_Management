import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../utils/api';

const NAV = [
  { section: 'Main', items: [
    { key: 'dashboard', icon: '⊞', label: 'Dashboard' },
    { key: 'projects', icon: '📁', label: 'Projects' },
    { key: 'tasks', icon: '✅', label: 'Tasks' },
    { key: 'kanban', icon: '📋', label: 'Kanban Board' },
    { key: 'calendar', icon: '📅', label: 'Calendar' },
    { key: 'meetings', icon: '🗓️', label: 'Meetings' },
  ]},
  { section: 'Workspace', items: [
    { key: 'contacts', icon: '👥', label: 'Contacts' },
    { key: 'messages', icon: '💬', label: 'Messages' },
    { key: 'team', icon: '🏢', label: 'Team' },
  ]},
  { section: 'Admin', items: [
    { key: 'admin', icon: '⚙️', label: 'Admin Panel', adminOnly: true },
  ]},
  { section: 'Account', items: [
    { key: 'settings', icon: '🔧', label: 'Settings' },
  ]},
];

const Sidebar = ({ active, onNav, collapsed, onToggle }) => {
  const { user } = useAuth();
  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-logo">
        <div className="logo-icon">T</div>
        {!collapsed && <span className="logo-text">Taskora</span>}
        <button onClick={onToggle} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: 18, padding: 2 }}>
          {collapsed ? '›' : '‹'}
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 16 }}>
        {NAV.map(({ section, items }) => {
          const visible = items.filter(i => !i.adminOnly || user?.role === 'admin');
          if (!visible.length) return null;
          return (
            <div className="nav-section" key={section}>
              {!collapsed && <div className="nav-section-label">{section}</div>}
              {visible.map(item => (
                <div key={item.key} className={`nav-item ${active === item.key ? 'active' : ''}`} onClick={() => onNav(item.key)} title={collapsed ? item.label : ''}>
                  <span className="nav-icon">{item.icon}</span>
                  {!collapsed && <span>{item.label}</span>}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      <div style={{ padding: '12px 8px', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="nav-item" style={{ cursor: 'default' }}>
          <div className="avatar" style={{ background: 'rgba(91,103,248,0.3)', color: '#fff', fontSize: 11, width: 28, height: 28 }}>
            {user?.avatar || user?.name?.[0] || 'U'}
          </div>
          {!collapsed && (
            <div style={{ overflow: 'hidden' }}>
              <div style={{ color: '#fff', fontSize: 12, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
              <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.role}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const NotificationBell = ({ onNav }) => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const ref = useRef(null);
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const load = async () => {
      try {
        const serverNotifs = await api.getNotifications();
        const notifs = [];

        // Member-relevant types only for members; all types for admin
        const MEMBER_TYPES = ['task_assigned', 'meeting', 'project_assigned', 'broadcast', 'message', 'project_completed'];
        serverNotifs
          .filter(n => !n.read && (isAdmin || MEMBER_TYPES.includes(n.type)))
          .forEach(n => notifs.push({
            id: n.id,
            icon: n.icon,
            type: n.type,
            title: n.title,
            sub: n.sub,
            color: n.type === 'task_assigned' ? '#5b67f8'
              : n.type === 'meeting' ? '#8b5cf6'
              : n.type === 'project_assigned' ? '#3b82f6'
              : n.type === 'project_completed' ? '#22c55e'
              : n.type === 'task_completed' ? '#16a34a'
              : n.type === 'broadcast' ? '#dc2626'
              : n.type === 'message' ? '#5b67f8'
              : '#f59e0b',
            bg: n.type === 'task_assigned' ? '#eef0ff'
              : n.type === 'meeting' ? '#ede9fe'
              : n.type === 'project_assigned' ? '#dbeafe'
              : n.type === 'project_completed' || n.type === 'task_completed' ? '#dcfce7'
              : n.type === 'broadcast' ? '#fee2e2'
              : n.type === 'message' ? '#eef0ff'
              : '#fef3c7',
            page: n.type === 'task_assigned' || n.type === 'task_completed' ? 'tasks'
              : n.type === 'meeting' ? 'meetings'
              : n.type === 'message' || n.type === 'broadcast' ? 'messages'
              : 'projects',
            serverId: n.id,
          }));

        // Admin-only: client-side overdue + due-soon + today's meetings
        if (isAdmin) {
          const [meetings, tasks] = await Promise.all([api.getMeetings(), api.getTasks()]);
          const today = new Date().toISOString().slice(0, 10);
          const now = new Date();
          const in3Days = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

          meetings.filter(m => m.date === today).forEach(m => notifs.push({
            id: `meet-${m.id}`, icon: '🗓️', type: 'meeting-today',
            title: `Meeting today: ${m.title}`, sub: `at ${m.time}`,
            color: '#8b5cf6', bg: '#ede9fe', page: 'meetings',
          }));

          tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'done')
            .forEach(t => notifs.push({
              id: `over-${t.id}`, icon: '🔴', type: 'overdue',
              title: `Overdue: ${t.title}`, sub: `Due ${t.dueDate}`,
              color: '#ef4444', bg: '#fee2e2', page: 'tasks',
            }));

          tasks.filter(t => t.dueDate && new Date(t.dueDate) >= now && new Date(t.dueDate) <= in3Days && t.status !== 'done')
            .forEach(t => notifs.push({
              id: `due-${t.id}`, icon: '⏰', type: 'due-soon',
              title: `Due soon: ${t.title}`, sub: `Due ${t.dueDate}`,
              color: '#f59e0b', bg: '#fef3c7', page: 'tasks',
            }));
        }

        setNotifications(notifs);
      } catch (_) {}
    };
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, [isAdmin]);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const unread = notifications.length;

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ position: 'relative', background: 'none', border: '1.5px solid var(--border)', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', fontSize: 18, color: 'var(--text-primary)', display: 'flex', alignItems: 'center' }}
        title="Notifications"
      >
        🔔
        {unread > 0 && (
          <span style={{
            position: 'absolute', top: -4, right: -4,
            background: '#ef4444', color: '#fff',
            borderRadius: '50%', width: 18, height: 18,
            fontSize: 10, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid var(--card-bg)',
          }}>{unread > 9 ? '9+' : unread}</span>
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute', right: 0, top: 'calc(100% + 8px)',
          background: 'var(--card-bg)', border: '1px solid var(--border)',
          borderRadius: 12, boxShadow: 'var(--shadow-lg)',
          width: 320, zIndex: 300, overflow: 'hidden',
          animation: 'slideUp 0.15s',
        }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, fontSize: 14 }}>Notifications</span>
            {unread > 0 && <span className="badge badge-danger">{unread} new</span>}
          </div>

          {notifications.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>✅</div>
              All caught up!
            </div>
          ) : (
            <div style={{ maxHeight: 360, overflowY: 'auto' }}>
              {notifications.map(n => (
                <div
                  key={n.id}
                  onClick={() => {
                    if (n.serverId) api.markNotificationRead(n.serverId).catch(() => {});
                    onNav(n.page); setOpen(false);
                  }}
                  style={{
                    display: 'flex', gap: 12, padding: '12px 16px',
                    borderBottom: '1px solid var(--border-light)',
                    cursor: 'pointer', transition: 'background 0.1s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ width: 34, height: 34, borderRadius: 8, background: n.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
                    {n.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{n.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{ padding: '10px 16px', borderTop: '1px solid var(--border-light)', display: 'flex', gap: 8 }}>
            <button className="btn btn-sm btn-outline" style={{ flex: 1 }} onClick={() => { onNav('meetings'); setOpen(false); }}>View Meetings</button>
            <button className="btn btn-sm btn-outline" style={{ flex: 1 }} onClick={() => { onNav('tasks'); setOpen(false); }}>View Tasks</button>
          </div>
        </div>
      )}
    </div>
  );
};

const Topbar = ({ page, onNav }) => {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);

  const pageNames = { dashboard: 'Dashboard', projects: 'Projects', tasks: 'Tasks', kanban: 'Kanban Board', contacts: 'Contacts', messages: 'Messages', team: 'Team', admin: 'Admin Panel', calendar: 'Calendar', meetings: 'Meetings', settings: 'Settings' };

  return (
    <div className="topbar">
      <div>
        <div className="page-title" style={{ fontSize: 18 }}>{pageNames[page] || 'Dashboard'}</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div className="search-input" style={{ display: 'flex' }}>
          <span style={{ color: 'var(--text-muted)' }}>🔍</span>
          <input placeholder="Search..." />
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggle}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          style={{ background: 'none', border: '1.5px solid var(--border)', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', fontSize: 16, color: 'var(--text-primary)', display: 'flex', alignItems: 'center' }}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        {/* Notification bell */}
        <NotificationBell onNav={onNav} />

        {/* Profile dropdown */}
        <div className="dropdown">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '6px 10px', borderRadius: 8, border: '1px solid var(--border)' }} onClick={() => setOpen(o => !o)}>
            <div className="avatar" style={{ width: 28, height: 28, fontSize: 11, background: 'var(--primary-light)', color: 'var(--primary)' }}>
              {user?.avatar || user?.name?.[0]}
            </div>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{user?.name?.split(' ')[0]}</span>
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>▾</span>
          </div>
          {open && (
            <div className="dropdown-menu" onClick={() => setOpen(false)}>
              <div className="dropdown-item" style={{ fontWeight: 600, color: 'var(--text-muted)', cursor: 'default', fontSize: 12 }}>{user?.email}</div>
              <div className="dropdown-divider" />
              {user?.role === 'admin' && <div className="dropdown-item" onClick={() => onNav('admin')}>⚙️ Admin Panel</div>}
              <div className="dropdown-item" onClick={() => onNav('settings')}>🔧 Settings</div>
              <div className="dropdown-divider" />
              <div className="dropdown-item" onClick={logout}>🚪 Sign Out</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ScrollToTop = () => {
  const [visible, setVisible] = useState(false);
  const mainRef = useRef(null);

  useEffect(() => {
    const el = document.querySelector('.page-content');
    if (!el) return;
    mainRef.current = el;
    const onScroll = () => setVisible(el.scrollTop > 300);
    el.addEventListener('scroll', onScroll);
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const scrollUp = () => mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

  if (!visible) return null;

  return (
    <button
      onClick={scrollUp}
      title="Back to top"
      style={{
        position: 'fixed', bottom: 28, right: 28, zIndex: 500,
        width: 44, height: 44, borderRadius: '50%',
        background: 'var(--primary)', color: '#fff',
        border: 'none', cursor: 'pointer', fontSize: 20,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 4px 16px rgba(91,103,248,0.4)',
        transition: 'transform 0.15s, box-shadow 0.15s',
        animation: 'fadeIn 0.2s',
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(91,103,248,0.5)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(91,103,248,0.4)'; }}
    >
      ↑
    </button>
  );
};

export const Layout = ({ page, onNav, children }) => {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="layout">
      <Sidebar active={page} onNav={onNav} collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      <div className={`main ${collapsed ? 'collapsed' : ''}`}>
        <Topbar page={page} onNav={onNav} />
        <div className="page-content">{children}</div>
      </div>
      <ScrollToTop />
    </div>
  );
};

export default Layout;
