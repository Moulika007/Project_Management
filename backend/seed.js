require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const {
  User, Project, Task, Contact,
  Meeting, CalendarEvent, Activity,
} = require('./models');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskora');
  console.log('Connected to MongoDB');

  // Clear all collections
  await Promise.all([
    User.deleteMany({}), Project.deleteMany({}), Task.deleteMany({}),
    Contact.deleteMany({}), Meeting.deleteMany({}),
    CalendarEvent.deleteMany({}), Activity.deleteMany({}),
  ]);
  console.log('Cleared existing data');

  // Users
  const adminPw  = await bcrypt.hash('admin123', 10);
  const sarahPw  = await bcrypt.hash('user123',  10);

  const admin = await User.create({
    name: 'Admin User', email: 'admin@taskora.com', password: adminPw,
    role: 'admin', avatar: 'AU', department: 'Management',
  });
  const sarah = await User.create({
    name: 'Sarah Chen', email: 'sarah@company.com', password: sarahPw,
    role: 'member', avatar: 'SC', department: 'Engineering',
  });

  // Contacts (not real users — just contacts)
  const c1 = await Contact.create({ name: 'Mike Johnson',  email: 'mike@company.com',  phone: '+1 555-0102', company: 'TechCorp',     role: 'Senior Developer', status: 'active', avatar: 'MJ', notes: 'Full-stack specialist' });
  const c2 = await Contact.create({ name: 'Emily Davis',   email: 'emily@company.com', phone: '+1 555-0103', company: 'DesignStudio', role: 'UI/UX Designer',   status: 'active', avatar: 'ED', notes: 'Creative lead' });
  const c3 = await Contact.create({ name: 'Alex Rivera',   email: 'alex@company.com',  phone: '+1 555-0104', company: 'DevOps Inc',   role: 'DevOps Engineer',  status: 'active', avatar: 'AR', notes: 'Infrastructure expert' });
  await Contact.create({ name: 'Sarah Chen', email: 'sarah@company.com', phone: '+1 555-0101', company: 'TechCorp', role: 'Lead Engineer', status: 'active', avatar: 'SC', notes: 'Key technical resource' });

  // Projects
  const sarahMember = { id: sarah._id.toString(), name: sarah.name, email: sarah.email, avatar: sarah.avatar, role: 'Team Lead',          progress: 80 };
  const mikeMember  = { id: c1._id.toString(),    name: c1.name,    email: c1.email,    avatar: c1.avatar,    role: 'Frontend Developer', progress: 55 };
  const emilyMember = { id: c2._id.toString(),    name: c2.name,    email: c2.email,    avatar: c2.avatar,    role: 'UI Designer',        progress: 70 };
  const alexMember  = { id: c3._id.toString(),    name: c3.name,    email: c3.email,    avatar: c3.avatar,    role: 'DevOps Engineer',    progress: 35 };

  const proj1 = await Project.create({
    name: 'Website Redesign', description: 'Complete overhaul of company website with modern UI/UX',
    status: 'in-progress', priority: 'high', progress: 65,
    startDate: '2024-01-15', endDate: '2024-04-30', tags: ['design','frontend'],
    teamMembers: [sarahMember, mikeMember, emilyMember],
  });
  const proj2 = await Project.create({
    name: 'Mobile App v2.0', description: 'Second version of the mobile application with new features',
    status: 'planning', priority: 'medium', progress: 20,
    startDate: '2024-02-01', endDate: '2024-06-30', tags: ['mobile','react-native'],
    teamMembers: [mikeMember, alexMember],
  });
  const proj3 = await Project.create({
    name: 'API Integration', description: 'Integrate third-party payment and analytics APIs',
    status: 'completed', priority: 'high', progress: 100,
    startDate: '2024-01-01', endDate: '2024-02-28', tags: ['backend','api'],
    teamMembers: [
      { ...alexMember,  role: 'Team Lead',          progress: 100 },
      { ...sarahMember, role: 'Backend Developer',   progress: 100 },
    ],
  });
  const proj4 = await Project.create({
    name: 'Database Migration', description: 'Migrate from MySQL to PostgreSQL for better performance',
    status: 'in-progress', priority: 'critical', progress: 45,
    startDate: '2024-03-01', endDate: '2024-05-15', tags: ['database','devops'],
    teamMembers: [
      { ...emilyMember, role: 'Team Lead',      progress: 60 },
      { ...alexMember,  role: 'DevOps Engineer', progress: 35 },
      { ...mikeMember,  role: 'DBA',             progress: 40 },
    ],
  });

  // Tasks
  await Task.insertMany([
    { title: 'Design homepage mockup',  description: 'Create wireframes and high-fidelity designs', projectId: proj1._id, assigneeId: sarah._id, status: 'todo',        priority: 'high',   dueDate: '2024-04-15', tags: ['design'] },
    { title: 'Set up CI/CD pipeline',   description: 'Configure GitHub Actions for deployments',    projectId: proj4._id, assigneeId: sarah._id, status: 'in-progress', priority: 'medium', dueDate: '2024-04-20', tags: ['devops'] },
    { title: 'Write unit tests',        description: 'Achieve 80% test coverage for core modules',  projectId: proj3._id, assigneeId: sarah._id, status: 'todo',        priority: 'low',    dueDate: '2024-04-25', tags: ['testing'] },
    { title: 'Code review sprint 3',    description: 'Review all PRs from sprint 3',                projectId: proj1._id, assigneeId: sarah._id, status: 'done',        priority: 'medium', dueDate: '2024-03-30', tags: ['review'] },
  ]);

  // Meetings
  const d1 = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const d2 = new Date(Date.now() + 172800000).toISOString().split('T')[0];
  const d3 = new Date(Date.now() + 259200000).toISOString().split('T')[0];

  await Meeting.insertMany([
    { title: 'Sprint Planning',  description: 'Plan sprint 4 tasks', projectId: proj1._id, date: d1, time: '10:00', duration: 60, meetingLink: 'https://meet.google.com/abc-defg-hij', attendees: [sarahMember, mikeMember, emilyMember] },
    { title: 'Database Review',  description: 'Review migration progress', projectId: proj4._id, date: d2, time: '14:00', duration: 45, meetingLink: 'https://meet.google.com/xyz-uvwx-rst', attendees: [emilyMember, alexMember, mikeMember] },
    { title: 'Design Sync',      description: 'Weekly design team sync',   projectId: proj1._id, date: d3, time: '11:00', duration: 30, meetingLink: '', attendees: [sarahMember, emilyMember] },
  ]);

  // Calendar events
  await CalendarEvent.insertMany([
    { title: 'Website Launch Deadline', date: '2024-04-30', type: 'important', color: '#dc2626', projectId: proj1._id },
    { title: 'Mobile App Beta Release', date: '2024-06-15', type: 'milestone', color: '#f59e0b', projectId: proj2._id },
  ]);

  // Activities
  await Activity.insertMany([
    { type: 'project_created', message: 'Website Redesign project was created' },
    { type: 'task_completed',  message: 'API Integration project marked as completed' },
  ]);

  console.log('✅ Seed complete!');
  console.log('   Admin  → admin@taskora.com  / admin123');
  console.log('   Member → sarah@company.com  / user123');
  await mongoose.disconnect();
};

seed().catch(e => { console.error(e); process.exit(1); });
