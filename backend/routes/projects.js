const router  = require('express').Router();
const bcrypt   = require('bcryptjs');
const { Project, User, Activity, Notification } = require('../models');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const generatePassword = () => `taskora${Math.floor(1000 + Math.random() * 9000)}`;
const fmt = (p) => { const o = p.toObject ? p.toObject() : p; return { ...o, id: o._id }; };

const ensureUser = async (member) => {
  const existing = await User.findOne({ email: member.email.toLowerCase() });
  if (existing) return { user: existing, isNew: false, plainPassword: null };
  const plain    = generatePassword();
  const hashed   = await bcrypt.hash(plain, 10);
  const initials = (member.name || member.email).split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const newUser  = await User.create({
    name: member.name || member.email.split('@')[0],
    email: member.email.toLowerCase(), password: hashed,
    role: 'member', avatar: member.avatar || initials,
    department: member.department || 'General', isNewUser: true,
  });
  await Activity.create({ type: 'user_joined', message: `${newUser.name} was added to Taskora`, userId: newUser._id });
  return { user: newUser, isNew: true, plainPassword: plain };
};

const notifyMember = async (userId, projectName, description) => {
  await Notification.create({ userId, type: 'project_assigned', icon: '📁', title: `You were added to: ${projectName}`, sub: description?.slice(0, 80) || '', read: false });
};

// GET
router.get('/', authMiddleware, async (req, res) => {
  try {
    const projects = req.user.role === 'admin'
      ? await Project.find().sort({ createdAt: -1 })
      : await Project.find({ 'teamMembers.id': req.user.id }).sort({ createdAt: -1 });
    res.json(projects.map(fmt));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// POST — any authenticated user can create a project
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, description, status, priority, startDate, endDate, tags, teamMembers } = req.body;
    if (!name) return res.status(400).json({ message: 'Project name required' });
    const project = await Project.create({
      name, description: description || '', status: status || 'planning',
      priority: priority || 'medium', progress: 0,
      startDate: startDate || '', endDate: endDate || '',
      tags: tags || [], teamMembers: teamMembers || [],
    });
    await Activity.create({ type: 'project_created', message: `Project "${name}" was created`, userId: req.user.id });
    for (const member of (teamMembers || [])) {
      if (!member.email) continue;
      const { user: mu, isNew, plainPassword } = await ensureUser(member);
      const mIdx = project.teamMembers.findIndex(m => m.email === member.email);
      if (mIdx !== -1) { project.teamMembers[mIdx].id = mu._id.toString(); await project.save(); }
      await notifyMember(mu._id, project.name, project.description);
    }
    res.status(201).json(fmt(project));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// PUT — admin always; member only if they belong to the project
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (req.user.role !== 'admin' && !project.teamMembers.some(m => m.id === req.user.id))
      return res.status(403).json({ message: 'Not authorized' });
    const oldEmails  = new Set((project.teamMembers || []).map(m => m.email));
    const newMembers = req.body.teamMembers || [];
    if (req.body.status === 'completed' && project.status !== 'completed') {
      await Activity.create({ type: 'project_completed', message: `Project "${project.name}" was marked as completed`, userId: req.user.id });
      for (const m of project.teamMembers) {
        const mu = await User.findOne({ email: m.email });
        if (mu) await Notification.create({ userId: mu._id, type: 'project_completed', icon: '🎉', title: `Project completed: ${project.name}`, sub: 'Great work!' });
      }
    }
    Object.assign(project, { ...req.body, _id: project._id });
    await project.save();
    for (const member of newMembers.filter(m => !oldEmails.has(m.email))) {
      if (!member.email) continue;
      const { user: mu, isNew, plainPassword } = await ensureUser(member);
      const mIdx = project.teamMembers.findIndex(m => m.email === member.email);
      if (mIdx !== -1) { project.teamMembers[mIdx].id = mu._id.toString(); await project.save(); }
      await notifyMember(mu._id, project.name, project.description);
    }
    res.json(fmt(project));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// PUT member progress
router.put('/:id/member-progress', authMiddleware, async (req, res) => {
  try {
    const { memberId, progress } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const m = project.teamMembers.find(m => m.id === memberId);
    if (!m) return res.status(404).json({ message: 'Member not found' });
    m.progress = Number(progress);
    await project.save();
    res.json(fmt(project));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// DELETE — admin only
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    await Activity.create({ type: 'project_deleted', message: `Project "${project.name}" was deleted`, userId: req.user.id });
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
