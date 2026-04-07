const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const adminPasswordHash = bcrypt.hashSync('admin123', 10);
const userPasswordHash = bcrypt.hashSync('user123', 10);

const adminId = uuidv4();
const userId1 = uuidv4();
const proj1Id = uuidv4();
const proj2Id = uuidv4();
const proj3Id = uuidv4();
const proj4Id = uuidv4();

const contact1 = { id: userId1, name: 'Sarah Chen', email: 'sarah@company.com', avatar: 'SC' };
const contact2 = { id: uuidv4(), name: 'Mike Johnson', email: 'mike@company.com', avatar: 'MJ' };
const contact3 = { id: uuidv4(), name: 'Emily Davis', email: 'emily@company.com', avatar: 'ED' };
const contact4 = { id: uuidv4(), name: 'Alex Rivera', email: 'alex@company.com', avatar: 'AR' };

const store = {
  users: [
    { id: adminId, name: 'Admin User', email: 'admin@taskora.com', password: adminPasswordHash, role: 'admin', avatar: 'AU', department: 'Management', status: 'active', createdAt: new Date().toISOString() },
    { id: userId1, name: 'Sarah Chen', email: 'sarah@company.com', password: userPasswordHash, role: 'member', avatar: 'SC', department: 'Engineering', status: 'active', createdAt: new Date().toISOString() },
  ],
  projects: [
    {
      id: proj1Id, name: 'Website Redesign', description: 'Complete overhaul of company website with modern UI/UX', status: 'in-progress', priority: 'high', progress: 65,
      startDate: '2024-01-15', endDate: '2024-04-30',
      team: [], tags: ['design', 'frontend'],
      teamMembers: [
        { ...contact1, role: 'Team Lead', progress: 80 },
        { ...contact2, role: 'Frontend Developer', progress: 55 },
        { ...contact3, role: 'UI Designer', progress: 70 },
      ],
      createdAt: new Date().toISOString()
    },
    {
      id: proj2Id, name: 'Mobile App v2.0', description: 'Second version of the mobile application with new features', status: 'planning', priority: 'medium', progress: 20,
      startDate: '2024-02-01', endDate: '2024-06-30',
      team: [], tags: ['mobile', 'react-native'],
      teamMembers: [
        { ...contact2, role: 'Team Lead', progress: 30 },
        { ...contact4, role: 'Mobile Developer', progress: 15 },
      ],
      createdAt: new Date().toISOString()
    },
    {
      id: proj3Id, name: 'API Integration', description: 'Integrate third-party payment and analytics APIs', status: 'completed', priority: 'high', progress: 100,
      startDate: '2024-01-01', endDate: '2024-02-28',
      team: [], tags: ['backend', 'api'],
      teamMembers: [
        { ...contact4, role: 'Team Lead', progress: 100 },
        { ...contact1, role: 'Backend Developer', progress: 100 },
      ],
      createdAt: new Date().toISOString()
    },
    {
      id: proj4Id, name: 'Database Migration', description: 'Migrate from MySQL to PostgreSQL for better performance', status: 'in-progress', priority: 'critical', progress: 45,
      startDate: '2024-03-01', endDate: '2024-05-15',
      team: [], tags: ['database', 'devops'],
      teamMembers: [
        { ...contact3, role: 'Team Lead', progress: 60 },
        { ...contact4, role: 'DevOps Engineer', progress: 35 },
        { ...contact2, role: 'DBA', progress: 40 },
      ],
      createdAt: new Date().toISOString()
    }
  ],
  tasks: [
    { id: uuidv4(), title: 'Design homepage mockup', description: 'Create wireframes and high-fidelity designs for homepage', projectId: proj1Id, assigneeId: contact1.id, status: 'todo', priority: 'high', dueDate: '2024-04-15', tags: ['design'], createdAt: new Date().toISOString() },
    { id: uuidv4(), title: 'Set up CI/CD pipeline', description: 'Configure GitHub Actions for automated deployments', projectId: proj4Id, assigneeId: contact4.id, status: 'in-progress', priority: 'medium', dueDate: '2024-04-20', tags: ['devops'], createdAt: new Date().toISOString() },
    { id: uuidv4(), title: 'Write unit tests', description: 'Achieve 80% test coverage for core modules', projectId: proj3Id, assigneeId: contact1.id, status: 'todo', priority: 'low', dueDate: '2024-04-25', tags: ['testing'], createdAt: new Date().toISOString() },
    { id: uuidv4(), title: 'Code review sprint 3', description: 'Review all PRs from sprint 3', projectId: proj1Id, assigneeId: contact2.id, status: 'done', priority: 'medium', dueDate: '2024-03-30', tags: ['review'], createdAt: new Date().toISOString() }
  ],
  contacts: [
    { ...contact1, phone: '+1 555-0101', company: 'TechCorp', role: 'Lead Engineer', status: 'active', notes: 'Key technical resource', createdAt: new Date().toISOString() },
    { ...contact2, phone: '+1 555-0102', company: 'TechCorp', role: 'Senior Developer', status: 'active', notes: 'Full-stack specialist', createdAt: new Date().toISOString() },
    { ...contact3, phone: '+1 555-0103', company: 'DesignStudio', role: 'UI/UX Designer', status: 'active', notes: 'Creative lead', createdAt: new Date().toISOString() },
    { ...contact4, phone: '+1 555-0104', company: 'DevOps Inc', role: 'DevOps Engineer', status: 'active', notes: 'Infrastructure expert', createdAt: new Date().toISOString() },
  ],
  messages: [],
  notifications: [],
  meetings: [
    {
      id: uuidv4(), title: 'Sprint Planning', description: 'Plan sprint 4 tasks and priorities',
      projectId: proj1Id, date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      time: '10:00', duration: 60, meetingLink: 'https://meet.google.com/abc-defg-hij',
      attendees: [contact1, contact2, contact3],
      status: 'upcoming', createdAt: new Date().toISOString()
    },
    {
      id: uuidv4(), title: 'Database Review', description: 'Review migration progress and blockers',
      projectId: proj4Id, date: new Date(Date.now() + 172800000).toISOString().split('T')[0],
      time: '14:00', duration: 45, meetingLink: 'https://meet.google.com/xyz-uvwx-rst',
      attendees: [contact3, contact4, contact2],
      status: 'upcoming', createdAt: new Date().toISOString()
    },
    {
      id: uuidv4(), title: 'Design Sync', description: 'Weekly design team sync',
      projectId: proj1Id, date: new Date(Date.now() + 259200000).toISOString().split('T')[0],
      time: '11:00', duration: 30, meetingLink: '',
      attendees: [contact1, contact3],
      status: 'upcoming', createdAt: new Date().toISOString()
    }
  ],
  calendarEvents: [
    { id: uuidv4(), title: 'Website Launch Deadline', date: '2024-04-30', type: 'important', color: '#dc2626', projectId: proj1Id, createdAt: new Date().toISOString() },
    { id: uuidv4(), title: 'Mobile App Beta Release', date: '2024-06-15', type: 'milestone', color: '#f59e0b', projectId: proj2Id, createdAt: new Date().toISOString() },
  ],
  activities: [
    { id: uuidv4(), type: 'project_created', message: 'Website Redesign project was created', userId: null, createdAt: new Date(Date.now() - 3600000).toISOString() },
    { id: uuidv4(), type: 'task_completed', message: 'API Integration project marked as completed', userId: null, createdAt: new Date(Date.now() - 7200000).toISOString() }
  ],
  stats: {
    totalRevenue: 48500,
    totalUsers: 1,
    completedProjects: 1,
    pendingTasks: 3
  }
};

module.exports = store;
