import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import { Layout } from './components/Layout';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Tasks from './pages/Tasks';
import Kanban from './pages/Kanban';
import Contacts from './pages/Contacts';
import Messages from './pages/Messages';
import Team from './pages/Team';
import AdminPanel from './pages/AdminPanel';
import Calendar from './pages/Calendar';
import Meetings from './pages/Meetings';
import Settings from './pages/Settings';

const AppInner = () => {
  const { user, loading } = useAuth();
  const [page, setPage] = useState('landing');   // 'landing' | 'admin' | 'member'
  const [appPage, setAppPage] = useState('dashboard');
  const [msgUserId, setMsgUserId] = useState(null);

  const navTo = (dest, param) => {
    setMsgUserId(dest === 'messages' ? (param || null) : null);
    setAppPage(dest);
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <div style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 600 }}>Loading Taskora...</div>
      </div>
    );
  }

  if (user) {
    const pages = {
      dashboard: <Dashboard onNav={navTo} />,
      projects: <Projects />,
      tasks: <Tasks />,
      kanban: <Kanban />,
      contacts: <Contacts />,
      messages: <Messages initialUserId={msgUserId} />,
      team: <Team onNav={navTo} />,
      calendar: <Calendar />,
      meetings: <Meetings />,
      admin: <AdminPanel onNav={navTo} />,
      settings: <Settings />,
    };
    return (
      <Layout page={appPage} onNav={navTo}>
        {pages[appPage] || <Dashboard onNav={navTo} />}
      </Layout>
    );
  }

  if (page === 'landing') {
    return <LandingPage onAdminLogin={() => setPage('admin')} onMemberLogin={() => setPage('member')} />;
  }

  return <AuthPage role={page} onBack={() => setPage('landing')} />;
};

const App = () => (
  <ThemeProvider>
    <AuthProvider>
      <ToastProvider>
        <AppInner />
      </ToastProvider>
    </AuthProvider>
  </ThemeProvider>
);

export default App;
