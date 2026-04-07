import React from 'react';

const LandingPage = ({ onAdminLogin, onMemberLogin }) => (
  <div className="landing">
    <nav className="landing-nav">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div className="logo-icon">T</div>
        <span style={{ fontSize: 20, fontWeight: 800, color: '#fff', fontFamily: 'var(--font-alt)' }}>Taskora</span>
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        <button
          className="btn btn-outline"
          style={{ borderColor: 'rgba(255,255,255,0.3)', color: '#fff' }}
          onClick={onMemberLogin}
        >
          👤 Member Login
        </button>
        <button className="btn btn-primary" onClick={onAdminLogin}>
          ⚙️ Admin Login
        </button>
      </div>
    </nav>

    <div className="landing-hero">
      <div>
        {/* Badge */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(91,103,248,0.2)', border: '1px solid rgba(91,103,248,0.4)', borderRadius: 20, padding: '6px 16px', marginBottom: 28 }}>
          <span style={{ width: 8, height: 8, background: '#5b67f8', borderRadius: '50%', display: 'inline-block' }} />
          <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}>Project Management Reimagined</span>
        </div>

        <h1 className="hero-title">
          Manage Projects,<br />
          <span>Deliver Results</span>
        </h1>
        <p className="hero-sub">
          Taskora brings your team, tasks, and timelines together in one powerful workspace.
          Track progress, collaborate in real-time, and ship faster.
        </p>

        {/* Two clear CTA buttons */}
        <div className="hero-buttons">
          <button
            className="btn btn-primary"
            style={{ padding: '14px 36px', fontSize: 15, display: 'flex', alignItems: 'center', gap: 10 }}
            onClick={onAdminLogin}
          >
            <span style={{ fontSize: 20 }}>⚙️</span>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 700 }}>Admin</div>
              <div style={{ fontSize: 11, opacity: 0.85, fontWeight: 400 }}>Login or Register</div>
            </div>
          </button>
          <button
            className="btn"
            style={{ padding: '14px 36px', fontSize: 15, background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1.5px solid rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', gap: 10 }}
            onClick={onMemberLogin}
          >
            <span style={{ fontSize: 20 }}>👤</span>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 700 }}>Team Member</div>
              <div style={{ fontSize: 11, opacity: 0.75, fontWeight: 400 }}>Login with your credentials</div>
            </div>
          </button>
        </div>

        {/* Info note */}
        <div style={{ marginTop: 20, padding: '12px 20px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, maxWidth: 480, margin: '20px auto 0', fontSize: 13, color: 'rgba(255,255,255,0.55)', lineHeight: 1.6 }}>
          💡 <strong style={{ color: 'rgba(255,255,255,0.8)' }}>Team members</strong> receive their login credentials via email when the admin adds them to a project.
        </div>

        {/* Features */}
        <div className="hero-features" style={{ marginTop: 60 }}>
          {[
            { icon: '📊', title: 'Real-time Dashboard', desc: 'Instant visibility into project health, team performance, and key metrics.' },
            { icon: '✅', title: 'Task Management', desc: 'Create, assign, and track tasks with priorities, due dates, and Kanban boards.' },
            { icon: '👥', title: 'Team Collaboration', desc: 'Message teammates, get notifications, and stay aligned with activity feeds.' },
          ].map((f, i) => (
            <div className="hero-feature" key={i}>
              <div className="hero-feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div style={{ marginTop: 60, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 32, display: 'flex', gap: 48, justifyContent: 'center', flexWrap: 'wrap' }}>
          {[['500+','Teams'],['50K+','Tasks Completed'],['99.9%','Uptime'],['24/7','Support']].map(([val, label]) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#fff', fontFamily: 'var(--font-alt)' }}>{val}</div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default LandingPage;
