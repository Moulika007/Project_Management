import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const SKILL_SUGGESTIONS = [
  'React','Node.js','Python','Java','UI/UX','DevOps',
  'MongoDB','AWS','TypeScript','Flutter','Django','PostgreSQL',
];

const AuthPage = ({ role, onBack }) => {
  const isAdmin = role === 'admin';

  const [tab, setTab]         = useState('login');
  const [showPw, setShowPw]   = useState(false);
  const [loading, setLoading] = useState(false);
  const [skillInput, setSkillInput] = useState('');

  const [form, setForm] = useState({
    name: '', email: '', password: '', department: '',
    phone: '', bio: '', skills: [], experience: '', linkedin: '',
  });

  const { login, register } = useAuth();
  const { showToast }       = useToast();

  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const switchTab = (t) => {
    setTab(t);
    setForm({ name:'', email:'', password:'', department:'', phone:'', bio:'', skills:[], experience:'', linkedin:'' });
    setSkillInput('');
  };

  // ── Quick-fill demo credentials ─────────────────────────────────────────
  const fillAdmin  = () => setForm(f => ({ ...f, email: 'admin@taskora.com',  password: 'admin123' }));
  const fillMember = () => setForm(f => ({ ...f, email: 'sarah@company.com',  password: 'user123'  }));

  // ── Skills helpers ───────────────────────────────────────────────────────
  const addSkill = (s) => {
    const skill = s.trim();
    if (skill && !form.skills.includes(skill))
      upd('skills', [...form.skills, skill]);
    setSkillInput('');
  };
  const removeSkill = (s) => upd('skills', form.skills.filter(x => x !== s));

  // ── Submit ───────────────────────────────────────────────────────────────
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (tab === 'login') {
        const u = await login(form.email.trim(), form.password);
        showToast(`Welcome back, ${u.name}! 👋`, 'success');
      } else {
        if (!form.name.trim())        { showToast('Name is required', 'error');                        setLoading(false); return; }
        if (form.password.length < 6) { showToast('Password must be at least 6 characters', 'error'); setLoading(false); return; }
        const u = await register(
          form.name, form.email, form.password, form.department,
          form.phone, form.bio, form.skills, form.experience, form.linkedin
        );
        showToast(
          isAdmin
            ? `Admin account created! Welcome, ${u.name} 🎉`
            : `Registered! Welcome, ${u.name} 🎉 The admin will review your profile and assign you to a project.`,
          'success'
        );
      }
    } catch (err) {
      showToast(err.message, 'error');
      setLoading(false);
    }
  };

  const isRegisterWide = tab === 'register' && !isAdmin;

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0c1a 0%, #0f1535 50%, #1a0a2e 100%)',
      display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
      padding: '40px 20px', overflowY: 'auto',
    }}>
      <div style={{ width: '100%', maxWidth: isRegisterWide ? 560 : 440 }}>

        {/* ── Logo ── */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
            <div style={{
              width: 42, height: 42, borderRadius: 10, fontSize: 20, fontWeight: 800, color: '#fff',
              background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>T</div>
            <span style={{ fontSize: 24, fontWeight: 800, background: 'linear-gradient(90deg,#fff,#a5b4fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Taskora
            </span>
          </div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: isAdmin ? 'rgba(245,158,11,0.12)' : 'rgba(99,102,241,0.12)',
            border: `1px solid ${isAdmin ? 'rgba(245,158,11,0.3)' : 'rgba(99,102,241,0.3)'}`,
            borderRadius: 20, padding: '4px 14px',
          }}>
            <span>{isAdmin ? '⚙️' : '👤'}</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: isAdmin ? '#fbbf24' : '#818cf8' }}>
              {isAdmin ? 'Administrator Access' : 'Team Member Access'}
            </span>
          </div>
        </div>

        {/* ── Card ── */}
        <div style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 20, padding: 32,
          backdropFilter: 'blur(20px)',
        }}>

          {/* ── Tabs ── */}
          <div style={{ display: 'flex', background: 'rgba(0,0,0,0.3)', borderRadius: 10, padding: 4, marginBottom: 24, gap: 4 }}>
            {['login', 'register'].map(t => (
              <button key={t} type="button" onClick={() => switchTab(t)} style={{
                flex: 1, padding: '9px', borderRadius: 8, border: 'none', cursor: 'pointer',
                fontWeight: 600, fontSize: 13,
                background: tab === t ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'transparent',
                color: tab === t ? '#fff' : 'rgba(255,255,255,0.4)',
                transition: 'all 0.15s',
              }}>
                {t === 'login'
                  ? '🔑 Sign In'
                  : isAdmin ? '✨ Register Admin' : '📝 Register'}
              </button>
            ))}
          </div>

          {/* ── Demo credentials box (login tab only) ── */}
          {tab === 'login' && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>
                Quick Demo Login
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={fillAdmin} style={{
                  flex: 1, padding: '9px 12px', borderRadius: 10,
                  border: '1.5px solid rgba(245,158,11,0.4)',
                  background: 'rgba(245,158,11,0.08)', color: '#fbbf24',
                  fontSize: 12, fontWeight: 700, cursor: 'pointer',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                }}>
                  <span>⚙️ Admin</span>
                  <span style={{ fontSize: 10, opacity: 0.8, fontFamily: 'monospace' }}>admin@taskora.com</span>
                  <span style={{ fontSize: 10, opacity: 0.8, fontFamily: 'monospace' }}>admin123</span>
                </button>
                <button type="button" onClick={fillMember} style={{
                  flex: 1, padding: '9px 12px', borderRadius: 10,
                  border: '1.5px solid rgba(99,102,241,0.4)',
                  background: 'rgba(99,102,241,0.08)', color: '#a5b4fc',
                  fontSize: 12, fontWeight: 700, cursor: 'pointer',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                }}>
                  <span>👤 Member</span>
                  <span style={{ fontSize: 10, opacity: 0.8, fontFamily: 'monospace' }}>sarah@company.com</span>
                  <span style={{ fontSize: 10, opacity: 0.8, fontFamily: 'monospace' }}>user123</span>
                </button>
              </div>
              <div style={{ textAlign: 'center', fontSize: 11, color: 'rgba(255,255,255,0.25)', marginTop: 8 }}>
                Click a button above to auto-fill credentials
              </div>
            </div>
          )}

          {/* ── Member register info ── */}
          {!isAdmin && tab === 'register' && (
            <div style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 10, padding: '10px 14px', marginBottom: 20, fontSize: 12, color: 'rgba(34,197,94,0.8)', lineHeight: 1.6 }}>
              ✅ Fill in your profile — the admin will review it and assign you to a project.
            </div>
          )}

          <form onSubmit={submit}>

            {/* ── Register fields ── */}
            {tab === 'register' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ color: 'rgba(255,255,255,0.7)' }}>Full Name *</label>
                    <input className="form-control" style={inputStyle}
                      value={form.name} onChange={e => upd('name', e.target.value)} placeholder="John Smith" required />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ color: 'rgba(255,255,255,0.7)' }}>Department</label>
                    <input className="form-control" style={inputStyle}
                      value={form.department} onChange={e => upd('department', e.target.value)} placeholder="Engineering" />
                  </div>
                </div>

                {/* Extra fields for member registration */}
                {!isAdmin && (
                  <>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ color: 'rgba(255,255,255,0.7)' }}>Phone</label>
                        <input className="form-control" style={inputStyle}
                          value={form.phone} onChange={e => upd('phone', e.target.value)} placeholder="+1 555-0100" />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ color: 'rgba(255,255,255,0.7)' }}>Experience</label>
                        <select className="form-control" style={{ ...inputStyle, cursor: 'pointer' }}
                          value={form.experience} onChange={e => upd('experience', e.target.value)}>
                          <option value="">Select...</option>
                          {['< 1 year','1-2 years','3-5 years','5-8 years','8-10 years','10+ years'].map(o => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="form-group" style={{ marginTop: 12 }}>
                      <label className="form-label" style={{ color: 'rgba(255,255,255,0.7)' }}>Skills</label>
                      {form.skills.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                          {form.skills.map(s => (
                            <span key={s} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 10px', background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.35)', borderRadius: 20, fontSize: 12, color: '#a5b4fc', fontWeight: 600 }}>
                              {s}
                              <span style={{ cursor: 'pointer', opacity: 0.7, fontSize: 14 }} onClick={() => removeSkill(s)}>×</span>
                            </span>
                          ))}
                        </div>
                      )}
                      <input className="form-control" style={inputStyle}
                        value={skillInput}
                        onChange={e => setSkillInput(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(skillInput); } }}
                        placeholder="Type a skill and press Enter..." />
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
                        {SKILL_SUGGESTIONS.filter(s => !form.skills.includes(s)).slice(0, 8).map(s => (
                          <span key={s} onClick={() => addSkill(s)} style={{ padding: '2px 10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12, fontSize: 11, color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}>
                            + {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label" style={{ color: 'rgba(255,255,255,0.7)' }}>Bio / About You</label>
                      <textarea className="form-control" style={{ ...inputStyle, minHeight: 72, resize: 'vertical' }}
                        value={form.bio} onChange={e => upd('bio', e.target.value)}
                        placeholder="Tell the admin about your background and what you'd like to work on..." />
                    </div>

                    <div className="form-group">
                      <label className="form-label" style={{ color: 'rgba(255,255,255,0.7)' }}>LinkedIn (optional)</label>
                      <input className="form-control" style={inputStyle}
                        value={form.linkedin} onChange={e => upd('linkedin', e.target.value)}
                        placeholder="https://linkedin.com/in/yourname" />
                    </div>
                  </>
                )}
              </>
            )}

            {/* ── Email ── */}
            <div className="form-group">
              <label className="form-label" style={{ color: 'rgba(255,255,255,0.7)' }}>Email Address *</label>
              <input className="form-control" type="email" style={inputStyle}
                value={form.email} onChange={e => upd('email', e.target.value)}
                placeholder="you@company.com" required />
            </div>

            {/* ── Password ── */}
            <div className="form-group">
              <label className="form-label" style={{ color: 'rgba(255,255,255,0.7)' }}>Password *</label>
              <div style={{ position: 'relative' }}>
                <input className="form-control" type={showPw ? 'text' : 'password'}
                  style={{ ...inputStyle, paddingRight: 42 }}
                  value={form.password} onChange={e => upd('password', e.target.value)}
                  placeholder={tab === 'register' ? 'Min. 6 characters' : '••••••••'} required />
                <button type="button" onClick={() => setShowPw(s => !s)} style={{
                  position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', fontSize: 16,
                  color: 'rgba(255,255,255,0.4)',
                }}>
                  {showPw ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {/* ── Submit ── */}
            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '13px', borderRadius: 10, border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
              color: '#fff', fontWeight: 700, fontSize: 15, marginTop: 4,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              opacity: loading ? 0.7 : 1, transition: 'opacity 0.15s',
            }}>
              {loading
                ? <span className="loader" style={{ width: 18, height: 18, borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} />
                : tab === 'login'
                  ? '🚀 Sign In'
                  : isAdmin ? '✨ Create Admin Account' : '📝 Submit & Register'
              }
            </button>
          </form>
        </div>

        {/* ── Back ── */}
        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13, cursor: 'pointer' }} onClick={onBack}>
            ← Back to home
          </span>
        </div>
      </div>
    </div>
  );
};

const inputStyle = {
  background: 'rgba(255,255,255,0.07)',
  border: '1px solid rgba(255,255,255,0.15)',
  color: '#fff',
};

export default AuthPage;
