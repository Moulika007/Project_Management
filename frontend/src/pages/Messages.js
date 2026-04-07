import React, { useEffect, useState, useRef } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const AVATAR_COLORS = [
  ['#eef0ff','#5b67f8'],['#dcfce7','#16a34a'],['#fee2e2','#dc2626'],
  ['#fef3c7','#b45309'],['#dbeafe','#1d4ed8'],['#fce7f3','#9d174d'],
];
const getColor = (name) => AVATAR_COLORS[(name?.charCodeAt(0) || 0) % AVATAR_COLORS.length];

const Messages = ({ initialUserId }) => {
  const [messages, setMessages]   = useState([]);
  const [users, setUsers]         = useState([]);
  const [projects, setProjects]   = useState([]);
  const [selected, setSelected]   = useState(
    initialUserId ? { type: 'user', id: initialUserId } : null
  );
  const [text, setText]           = useState('');
  const [openSections, setOpenSections] = useState({});

  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'admin';
  const chatRef = useRef(null);

  const load = () => {
    Promise.all([api.getMessages(), api.getUsers(), api.getProjects()])
      .then(([m, u, p]) => {
        setMessages(m);
        setUsers(u.filter(u2 => u2.id !== user.id));
        setProjects(p);
      })
      .catch(console.error);
  };

  useEffect(() => {
    load();
    const i = setInterval(load, 5000);
    return () => clearInterval(i);
  }, []);

  // If navigated from Team page with a userId
  useEffect(() => {
    if (initialUserId) setSelected({ type: 'user', id: initialUserId });
  }, [initialUserId]);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, selected]);

  const send = async () => {
    if (!text.trim() || !selected) return;
    try {
      if (selected.type === 'user') {
        await api.sendMessage({ toId: selected.id, content: text.trim() });
      } else {
        await api.sendMessage({ projectId: selected.id, content: text.trim() });
      }
      setText(''); load();
    } catch (e) { showToast(e.message, 'error'); }
  };

  const sendBroadcast = async () => {
    if (!text.trim() || !selected || selected.type !== 'project' || !isAdmin) return;
    try {
      await api.broadcastMessage({ projectId: selected.id, content: text.trim() });
      setText('');
      showToast('Broadcast sent to team', 'success');
      load();
    } catch (e) { showToast(e.message, 'error'); }
  };

  // Projects this user belongs to (or all for admin)
  const myProjects = isAdmin
    ? projects
    : projects.filter(p => p.teamMembers?.some(m => m.id === user.id || m.email === user.email));

  const getConversation = () => {
    if (!selected) return [];
    let conv = [];
    if (selected.type === 'user') {
      conv = messages.filter(m =>
        !m.projectId &&
        ((m.fromId === user.id && m.toId === selected.id) ||
         (m.fromId === selected.id && m.toId === user.id))
      );
    } else {
      conv = messages.filter(m => m.projectId === selected.id);
    }
    return conv.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  };

  const getLastMsg = (id, type) => {
    const conv = messages.filter(m => {
      if (type === 'project') return m.projectId === id;
      return !m.projectId && (
        (m.fromId === user.id && m.toId === id) ||
        (m.fromId === id && m.toId === user.id)
      );
    }).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    return conv[conv.length - 1];
  };

  const unreadCount = (id, type) => {
    return messages.filter(m => {
      if (type === 'project') return m.projectId === id && m.fromId !== user.id && !m.read;
      return !m.projectId && m.toId === user.id && m.fromId === id && !m.read;
    }).length;
  };

  const toggleSection = (key) => setOpenSections(s => ({ ...s, [key]: !s[key] }));

  const conversation = getConversation();

  // Header info
  let headerTitle = '', headerSub = '', avatarStr = '';
  if (selected?.type === 'user') {
    const u = users.find(u => u.id === selected.id);
    headerTitle = u?.name;
    headerSub   = [u?.role, u?.department].filter(Boolean).join(' · ') || 'Team Member';
    avatarStr   = u?.avatar || u?.name?.slice(0, 2).toUpperCase();
  } else if (selected?.type === 'project') {
    const p = projects.find(p => p.id === selected.id);
    headerTitle = p?.name;
    headerSub   = `${p?.teamMembers?.length || 0} members · Group channel`;
    avatarStr   = '📁';
  }

  // Build unique teammates across all my projects (excluding self)
  const teammateMap = {};
  myProjects.forEach(p => {
    (p.teamMembers || []).forEach(m => {
      if (m.id !== user.id && m.email !== user.email) {
        if (!teammateMap[m.id]) {
          teammateMap[m.id] = { ...m, projects: [] };
        }
        teammateMap[m.id].projects.push({ id: p.id, name: p.name, progress: m.progress || 0 });
      }
    });
  });
  const teammates = Object.values(teammateMap);

  // DM list = all users not already in teammates (or show all for admin)
  const dmUsers = isAdmin
    ? users
    : users.filter(u => !teammateMap[u.id]);

  const SidebarItem = ({ id, type, avatar, name, sub, lastMsg, unread, isLead }) => {
    const isSel = selected?.type === type && selected.id === id;
    const [bg, color] = getColor(name);
    return (
      <div
        onClick={() => setSelected({ type, id })}
        style={{
          padding: '10px 14px', cursor: 'pointer',
          background: isSel ? 'var(--primary-light)' : 'transparent',
          borderLeft: `3px solid ${isSel ? 'var(--primary)' : 'transparent'}`,
          display: 'flex', gap: 10, alignItems: 'center',
          transition: 'background 0.1s',
        }}
        onMouseEnter={e => { if (!isSel) e.currentTarget.style.background = 'var(--border-light)'; }}
        onMouseLeave={e => { if (!isSel) e.currentTarget.style.background = 'transparent'; }}
      >
        <div className="avatar" style={{ width: 34, height: 34, fontSize: type === 'project' ? 16 : 12, background: type === 'project' ? 'var(--bg)' : bg, color: type === 'project' ? 'inherit' : color, fontWeight: 700, flexShrink: 0, border: isLead ? '2px solid #f59e0b' : 'none' }}>
          {avatar}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 600, fontSize: 13, color: isSel ? 'var(--primary)' : 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {type === 'project' ? `# ${name}` : name}
            </span>
            {unread > 0 && (
              <span style={{ background: 'var(--primary)', color: '#fff', borderRadius: 10, padding: '1px 6px', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{unread}</span>
            )}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {lastMsg
              ? (lastMsg.fromId === user.id ? `You: ${lastMsg.content}` : lastMsg.content)
              : sub}
          </div>
        </div>
      </div>
    );
  };

  const SectionHeader = ({ label, sectionKey, count }) => (
    <div
      onClick={() => toggleSection(sectionKey)}
      style={{ padding: '12px 14px 6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', userSelect: 'none' }}
    >
      <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.6 }}>
        {label} {count !== undefined && <span style={{ opacity: 0.6 }}>({count})</span>}
      </span>
      <span style={{ fontSize: 10, color: 'var(--text-muted)', transition: 'transform 0.15s', display: 'inline-block', transform: openSections[sectionKey] === false ? 'rotate(-90deg)' : 'rotate(0deg)' }}>▾</span>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Messages</div>
        <div className="page-subtitle">Chat with teammates and project groups</div>
      </div>

      <div className="card" style={{ display: 'flex', height: 620, overflow: 'hidden', padding: 0 }}>

        {/* ── Sidebar ── */}
        <div style={{ width: 290, borderRight: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', flexShrink: 0, background: 'var(--bg)' }}>
          <div style={{ flex: 1, overflowY: 'auto' }}>

            {/* 1. Project Channels */}
            {myProjects.length > 0 && (
              <div>
                <SectionHeader label="Project Channels" sectionKey="channels" count={myProjects.length} />
                {openSections['channels'] !== false && myProjects.map(p => (
                  <SidebarItem
                    key={`proj-${p.id}`}
                    id={p.id} type="project"
                    avatar="📁" name={p.name}
                    sub={`${p.teamMembers?.length || 0} members`}
                    lastMsg={getLastMsg(p.id, 'project')}
                    unread={unreadCount(p.id, 'project')}
                  />
                ))}
              </div>
            )}

            {/* 2. Project Teammates — grouped by project */}
            {myProjects.length > 0 && (
              <div>
                <SectionHeader label="Project Teammates" sectionKey="teammates" count={teammates.length} />
                {openSections['teammates'] !== false && (
                  <>
                    {myProjects.map(p => {
                      const members = (p.teamMembers || []).filter(m => m.id !== user.id && m.email !== user.email);
                      if (!members.length) return null;
                      const sKey = `proj-members-${p.id}`;
                      return (
                        <div key={p.id}>
                          {/* Project sub-header */}
                          <div
                            onClick={() => toggleSection(sKey)}
                            style={{ padding: '6px 14px 4px 20px', display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}
                          >
                            <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.4 }}>📁 {p.name}</span>
                            <span style={{ fontSize: 9, color: 'var(--text-muted)', marginLeft: 'auto' }}>{openSections[sKey] === false ? '▸' : '▾'}</span>
                          </div>

                          {openSections[sKey] !== false && members.map(m => {
                            const isLead = m.role?.toLowerCase().includes('lead');
                            const lastMsg = getLastMsg(m.id, 'user');
                            const unread  = unreadCount(m.id, 'user');
                            const resolvedUser = users.find(u => u.id === m.id || u.email === m.email);
                            const resolvedId = resolvedUser?.id || m.id;

                            return (
                              <div
                                key={`${p.id}-${m.id}`}
                                onClick={() => setSelected({ type: 'user', id: resolvedId })}
                                style={{
                                  padding: '8px 14px 8px 28px', cursor: 'pointer',
                                  background: selected?.type === 'user' && selected.id === resolvedId ? 'var(--primary-light)' : 'transparent',
                                  borderLeft: `3px solid ${selected?.type === 'user' && selected.id === resolvedId ? 'var(--primary)' : 'transparent'}`,
                                  display: 'flex', gap: 10, alignItems: 'center',
                                }}
                                onMouseEnter={e => { if (!(selected?.type === 'user' && selected.id === resolvedId)) e.currentTarget.style.background = 'var(--border-light)'; }}
                                onMouseLeave={e => { if (!(selected?.type === 'user' && selected.id === resolvedId)) e.currentTarget.style.background = 'transparent'; }}
                              >
                                {/* Avatar */}
                                <div style={{ position: 'relative', flexShrink: 0 }}>
                                  <div className="avatar" style={{ width: 30, height: 30, fontSize: 11, background: getColor(m.name)[0], color: getColor(m.name)[1], fontWeight: 700, border: isLead ? '2px solid #f59e0b' : 'none' }}>
                                    {m.avatar || m.name?.slice(0, 2).toUpperCase()}
                                  </div>
                                  {isLead && (
                                    <span style={{ position: 'absolute', top: -6, right: -6, fontSize: 10 }}>👑</span>
                                  )}
                                </div>

                                {/* Info */}
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontWeight: 600, fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: selected?.type === 'user' && selected.id === resolvedId ? 'var(--primary)' : 'var(--text-primary)' }}>
                                      {m.name}
                                    </span>
                                    {unread > 0 && (
                                      <span style={{ background: 'var(--primary)', color: '#fff', borderRadius: 10, padding: '1px 5px', fontSize: 9, fontWeight: 700 }}>{unread}</span>
                                    )}
                                  </div>
                                  {/* Role + progress */}
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                                    <span style={{ fontSize: 10, color: 'var(--text-muted)', flexShrink: 0 }}>{m.role || 'Member'}</span>
                                    <div style={{ flex: 1, background: '#e5e7eb', borderRadius: 4, height: 4, overflow: 'hidden' }}>
                                      <div style={{ height: '100%', borderRadius: 4, width: `${m.progress || 0}%`, background: (m.progress || 0) === 100 ? '#22c55e' : 'var(--primary)' }} />
                                    </div>
                                    <span style={{ fontSize: 9, fontWeight: 700, color: (m.progress || 0) === 100 ? '#16a34a' : 'var(--primary)', flexShrink: 0 }}>{m.progress || 0}%</span>
                                  </div>
                                  {lastMsg && (
                                    <div style={{ fontSize: 10, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 1 }}>
                                      {lastMsg.fromId === user.id ? `You: ${lastMsg.content}` : lastMsg.content}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </>
                )}
              </div>
            )}

            {/* 3. Direct Messages */}
            <div>
              <SectionHeader label="Direct Messages" sectionKey="dms" count={isAdmin ? users.length : dmUsers.length} />
              {openSections['dms'] !== false && (
                <>
                  {(isAdmin ? users : dmUsers).length === 0 ? (
                    <div style={{ padding: '8px 14px', color: 'var(--text-muted)', fontSize: 12 }}>No other users yet</div>
                  ) : (isAdmin ? users : dmUsers).map(u => (
                    <SidebarItem
                      key={`dm-${u.id}`}
                      id={u.id} type="user"
                      avatar={u.avatar || u.name?.slice(0, 2).toUpperCase()}
                      name={u.name}
                      sub={[u.role, u.department].filter(Boolean).join(' · ') || 'Team Member'}
                      lastMsg={getLastMsg(u.id, 'user')}
                      unread={unreadCount(u.id, 'user')}
                    />
                  ))}
                </>
              )}
            </div>

          </div>
        </div>

        {/* ── Chat Area ── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          {!selected ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', flexDirection: 'column', gap: 12 }}>
              <span style={{ fontSize: 48 }}>💬</span>
              <div style={{ fontWeight: 700, fontSize: 16 }}>Select a conversation</div>
              <div style={{ fontSize: 13 }}>Choose a project channel, teammate, or direct message</div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: 12, background: 'var(--card-bg)' }}>
                <div className="avatar" style={{ width: 38, height: 38, fontSize: selected.type === 'project' ? 18 : 13, background: selected.type === 'project' ? 'var(--bg)' : getColor(headerTitle)[0], color: selected.type === 'project' ? 'inherit' : getColor(headerTitle)[1], fontWeight: 700 }}>
                  {avatarStr}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{selected.type === 'project' ? `# ${headerTitle}` : headerTitle}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{headerSub}</div>
                </div>

                {/* Show project teammates in header for project channels */}
                {selected.type === 'project' && (() => {
                  const p = projects.find(p => p.id === selected.id);
                  return p?.teamMembers?.length > 0 ? (
                    <div style={{ marginLeft: 'auto', display: 'flex', gap: -6 }}>
                      {p.teamMembers.slice(0, 5).map((m, i) => (
                        <div key={m.id} className="avatar" title={m.name} style={{ width: 26, height: 26, fontSize: 9, background: getColor(m.name)[0], color: getColor(m.name)[1], fontWeight: 700, marginLeft: i > 0 ? -8 : 0, border: '2px solid var(--card-bg)', zIndex: 5 - i }}>
                          {m.avatar || m.name?.slice(0, 2).toUpperCase()}
                        </div>
                      ))}
                      {p.teamMembers.length > 5 && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 6, alignSelf: 'center' }}>+{p.teamMembers.length - 5}</div>}
                    </div>
                  ) : null;
                })()}
              </div>

              {/* Messages */}
              <div ref={chatRef} style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                {conversation.length === 0 ? (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, marginTop: 60 }}>
                    <div style={{ fontSize: 32, marginBottom: 8 }}>👋</div>
                    No messages yet. Say hello!
                  </div>
                ) : conversation.map(m => {
                  const isMe = m.fromId === user.id;
                  if (m.isBroadcast) {
                    return (
                      <div key={m.id} style={{ display: 'flex', justifyContent: 'center' }}>
                        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: '12px 18px', maxWidth: '80%', textAlign: 'center' }}>
                          <div style={{ color: '#dc2626', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>📢 BROADCAST · {m.fromName}</div>
                          <div style={{ color: '#991b1b', fontSize: 13 }}>{m.content}</div>
                          <div style={{ color: '#ef4444', fontSize: 10, marginTop: 4 }}>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                        </div>
                      </div>
                    );
                  }
                  return (
                    <div key={m.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', gap: 8, alignItems: 'flex-end' }}>
                      {!isMe && (
                        <div className="avatar" style={{ width: 26, height: 26, fontSize: 9, background: getColor(m.fromName)[0], color: getColor(m.fromName)[1], fontWeight: 700, flexShrink: 0, marginBottom: 16 }}>
                          {m.fromName?.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div style={{ maxWidth: '72%' }}>
                        {!isMe && selected.type === 'project' && (
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3, marginLeft: 2 }}>{m.fromName}</div>
                        )}
                        <div style={{
                          background: isMe ? 'var(--primary)' : 'var(--border-light)',
                          color: isMe ? '#fff' : 'var(--text-primary)',
                          padding: '10px 14px',
                          borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                          fontSize: 13, lineHeight: 1.5,
                          boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
                        }}>
                          {m.content}
                        </div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3, textAlign: isMe ? 'right' : 'left' }}>
                          {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Input */}
              <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border-light)', background: 'var(--card-bg)' }}>
                <div style={{ display: 'flex', gap: 10 }}>
                  <input
                    className="form-control"
                    style={{ flex: 1 }}
                    value={text}
                    onChange={e => setText(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
                    placeholder={`Message ${selected.type === 'project' ? `#${headerTitle}` : headerTitle}...`}
                  />
                  <button className="btn btn-primary" onClick={send} disabled={!text.trim()}>
                    Send 🚀
                  </button>
                  {isAdmin && selected.type === 'project' && (
                    <button
                      className="btn btn-outline"
                      style={{ color: '#dc2626', borderColor: '#fecaca', background: '#fef2f2' }}
                      onClick={sendBroadcast}
                      disabled={!text.trim()}
                      title="Broadcast to all project members"
                    >
                      📢
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;
