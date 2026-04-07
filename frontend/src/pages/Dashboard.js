import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#5b67f8', '#ff6b6b', '#22c55e', '#f59e0b'];

const monthlyData = [
  { month: 'Jan', tasks: 24, completed: 18 },
  { month: 'Feb', tasks: 31, completed: 25 },
  { month: 'Mar', tasks: 28, completed: 22 },
  { month: 'Apr', tasks: 42, completed: 35 },
  { month: 'May', tasks: 38, completed: 30 },
  { month: 'Jun', tasks: 55, completed: 48 },
];

const PriorityBadge = ({ p }) => {
  const map = { critical: 'badge-critical', high: 'badge-danger', medium: 'badge-warning', low: 'badge-success' };
  return <span className={`badge ${map[p] || 'badge-gray'}`} style={{ fontSize: 10, marginTop: 4 }}>{p}</span>;
};

const StatCard = ({ icon, label, value, change, color, bg }) => (
  <div className="stat-card">
    <div className="stat-icon" style={{ background: bg, color }}>{icon}</div>
    <div>
      <div className="stat-value">{value ?? '—'}</div>
      <div className="stat-label">{label}</div>
      {change !== undefined && (
        <div className="stat-change" style={{ color: change >= 0 ? 'var(--success)' : 'var(--danger)' }}>
          {change >= 0 ? '↑' : '↓'} {Math.abs(change)}% this month
        </div>
      )}
    </div>
  </div>
);

const Dashboard = ({ onNav }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [meetings, setMeetings] = useState([]);

  useEffect(() => {
    Promise.all([
      api.getStats(),
      api.getActivities(),
      api.getProjects(),
      api.getTasks(),
      api.getMeetings(),
    ]).then(([s, a, p, t, m]) => {
      setStats(s);
      setActivities(a);
      setProjects(p);
      setTasks(t);
      setMeetings(m);
    }).catch(console.error);
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const now = new Date();
  const in3 = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

  const todayMeetings = meetings.filter(m => m.date === today);
  const overdueTasks = tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'done');
  const dueSoonTasks = tasks.filter(t => t.dueDate && new Date(t.dueDate) >= now && new Date(t.dueDate) <= in3 && t.status !== 'done');

  const pieData = stats ? [
    { name: 'Completed', value: stats.completedProjects || 0 },
    { name: 'In Progress', value: stats.inProgressProjects || 0 },
    { name: 'Planning', value: Math.max(0, (stats.totalProjects || 0) - (stats.completedProjects || 0) - (stats.inProgressProjects || 0)) },
  ] : [];

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">
            {isAdmin ? '⚙️ Admin Dashboard' : `👋 Welcome, ${user?.name?.split(' ')[0]}!`}
          </div>
          <div className="page-subtitle">
            {isAdmin ? 'Full workspace overview' : 'Your personal workspace overview'}
          </div>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => onNav('projects')}>+ New Project</button>
        )}
      </div>

      {/* Today's alerts banner */}
      {(todayMeetings.length > 0 || overdueTasks.length > 0 || dueSoonTasks.length > 0) && (
        <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
          {todayMeetings.length > 0 && (
            <div
              onClick={() => onNav('meetings')}
              style={{ flex: 1, minWidth: 200, padding: '12px 16px', borderRadius: 10, background: '#eef0ff', border: '1px solid #c7d2fe', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}
            >
              <span style={{ fontSize: 20 }}>🗓️</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, color: '#3730a3' }}>{todayMeetings.length} meeting{todayMeetings.length > 1 ? 's' : ''} today</div>
                <div style={{ fontSize: 11, color: '#6366f1' }}>{todayMeetings.map(m => `${m.title} at ${m.time}`).join(' · ')}</div>
              </div>
            </div>
          )}
          {overdueTasks.length > 0 && (
            <div
              onClick={() => onNav('tasks')}
              style={{ flex: 1, minWidth: 200, padding: '12px 16px', borderRadius: 10, background: '#fee2e2', border: '1px solid #fecaca', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}
            >
              <span style={{ fontSize: 20 }}>🔴</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, color: '#991b1b' }}>{overdueTasks.length} overdue task{overdueTasks.length > 1 ? 's' : ''}</div>
                <div style={{ fontSize: 11, color: '#dc2626' }}>Needs immediate attention</div>
              </div>
            </div>
          )}
          {dueSoonTasks.length > 0 && (
            <div
              onClick={() => onNav('tasks')}
              style={{ flex: 1, minWidth: 200, padding: '12px 16px', borderRadius: 10, background: '#fef3c7', border: '1px solid #fde68a', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}
            >
              <span style={{ fontSize: 20 }}>⏰</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, color: '#92400e' }}>{dueSoonTasks.length} task{dueSoonTasks.length > 1 ? 's' : ''} due soon</div>
                <div style={{ fontSize: 11, color: '#b45309' }}>Due within 3 days</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="stats-grid">
        <StatCard icon="📁" label={isAdmin ? 'Total Projects' : 'My Projects'} value={stats?.totalProjects ?? 0} change={12} color="#5b67f8" bg="#eef0ff" />
        <StatCard icon="✅" label="Tasks Done" value={stats?.doneTasks ?? 0} change={8} color="#22c55e" bg="#dcfce7" />
        <StatCard icon="⏳" label="Pending Tasks" value={stats?.pendingTasks ?? 0} change={-3} color="#f59e0b" bg="#fef3c7" />
        <StatCard icon="👥" label="Team Members" value={stats?.totalUsers ?? 0} color="#3b82f6" bg="#dbeafe" />
        {isAdmin && <StatCard icon="📞" label="Contacts" value={stats?.totalContacts ?? 0} color="#8b5cf6" bg="#ede9fe" />}
        <StatCard icon="🎯" label="Completed Projects" value={stats?.completedProjects ?? 0} change={15} color="#ec4899" bg="#fce7f3" />
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-header">
            <span className="card-title">Task Trend</span>
            <span className="badge badge-primary">Last 6 months</span>
          </div>
          <div className="card-body chart-wrapper">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="cTasks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5b67f8" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#5b67f8" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="cDone" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="tasks" stroke="#5b67f8" fill="url(#cTasks)" strokeWidth={2} name="Tasks" />
                <Area type="monotone" dataKey="completed" stroke="#22c55e" fill="url(#cDone)" strokeWidth={2} name="Completed" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">Project Status</span></div>
          <div className="card-body chart-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* My Projects */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">{isAdmin ? 'All Projects' : 'My Projects'}</span>
            <span style={{ fontSize: 12, color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }} onClick={() => onNav('projects')}>View all →</span>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {projects.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                {isAdmin ? 'No projects yet' : 'You have not been assigned to any projects yet'}
              </div>
            ) : projects.slice(0, 5).map(p => (
              <div key={p.id} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6 }}>{p.name}</div>
                  <div className="progress">
                    <div className="progress-bar" style={{ width: `${p.progress}%`, background: p.progress === 100 ? '#22c55e' : '#5b67f8' }} />
                  </div>
                </div>
                <div style={{ textAlign: 'right', minWidth: 60 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--primary)' }}>{p.progress}%</div>
                  <PriorityBadge p={p.priority} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="card-header"><span className="card-title">Recent Activity</span></div>
          <div className="card-body" style={{ padding: 0 }}>
            {activities.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>No activity yet</div>
            ) : activities.slice(0, 6).map(a => (
              <div key={a.id} style={{ padding: '12px 20px', borderBottom: '1px solid var(--border-light)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, flexShrink: 0 }}>
                  {a.type === 'project_created' ? '📁' : a.type === 'project_completed' ? '🎉' : a.type === 'task_created' ? '✅' : a.type === 'user_joined' ? '👤' : '📌'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{a.message}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{new Date(a.createdAt).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
