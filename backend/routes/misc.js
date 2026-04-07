const router = require('express').Router();
const { User, Project, Task, Contact, Message, Meeting, CalendarEvent, Activity, Notification } = require('../models');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const fmt = d => { const o = d.toObject ? d.toObject() : d; return { ...o, id: o._id }; };

// ── Members (registered users + contacts merged, for project modal) ────────
router.get('/members', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const users    = await User.find({ role: 'member' }).select('-password').sort({ name: 1 });
    const contacts = await Contact.find().sort({ name: 1 });
    const emailSeen = new Set();
    const merged   = [];
    users.forEach(u => {
      emailSeen.add(u.email);
      merged.push({ id: String(u._id), name: u.name, email: u.email, avatar: u.avatar, phone: u.phone || '', role: u.department || 'Member', skills: u.skills || [], source: 'user' });
    });
    contacts.forEach(c => {
      if (!emailSeen.has(c.email)) {
        merged.push({ id: String(c._id), name: c.name, email: c.email, avatar: c.avatar, phone: c.phone || '', role: c.role || 'Contact', skills: [], source: 'contact' });
      }
    });
    res.json(merged);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ── Users ─────────────────────────────────────────────────────────────────
router.get('/users', authMiddleware, async (req, res) => {
  try {
    res.json((await User.find().select('-password').sort({ createdAt: -1 })).map(fmt));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get('/pending-users', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    res.json((await User.find({ role: 'member', isNewUser: true }).select('-password').sort({ createdAt: -1 })).map(fmt));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.put('/users/:id/assign', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { isNewUser: false });
    res.json({ message: 'User marked as assigned' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.delete('/users/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (req.params.id === req.user.id) return res.status(400).json({ message: 'Cannot delete yourself' });
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ── Stats ─────────────────────────────────────────────────────────────────
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const isAdmin  = req.user.role === 'admin';
    const projects = isAdmin ? await Project.find() : await Project.find({ 'teamMembers.id': req.user.id });
    const projectIds = projects.map(p => p._id);
    const tasks    = isAdmin ? await Task.find() : await Task.find({ $or: [{ projectId: { $in: projectIds } }, { assigneeId: req.user.id }] });
    res.json({
      totalProjects:      projects.length,
      totalTasks:         tasks.length,
      totalContacts:      await Contact.countDocuments(),
      totalUsers:         await User.countDocuments(),
      completedProjects:  projects.filter(p => p.status === 'completed').length,
      inProgressProjects: projects.filter(p => p.status === 'in-progress').length,
      pendingTasks:       tasks.filter(t => t.status !== 'done').length,
      doneTasks:          tasks.filter(t => t.status === 'done').length,
      totalMeetings:      await Meeting.countDocuments(),
    });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ── Activities ────────────────────────────────────────────────────────────
router.get('/activities', authMiddleware, async (req, res) => {
  try {
    res.json((await Activity.find().sort({ createdAt: -1 }).limit(20)).map(fmt));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ── Notifications ─────────────────────────────────────────────────────────
router.get('/notifications', authMiddleware, async (req, res) => {
  try {
    res.json((await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(30)).map(fmt));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.put('/notifications/read-all', authMiddleware, async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.user.id }, { read: true });
    res.json({ message: 'All marked read' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.put('/notifications/:id/read', authMiddleware, async (req, res) => {
  try {
    const n = await Notification.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, { read: true }, { new: true });
    if (!n) return res.status(404).json({ message: 'Not found' });
    res.json(fmt(n));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ── Messages ──────────────────────────────────────────────────────────────
router.get('/messages', authMiddleware, async (req, res) => {
  try {
    res.json((await Message.find({ $or: [{ projectId: { $ne: null } }, { toId: req.user.id }, { fromId: req.user.id }] }).sort({ createdAt: 1 })).map(fmt));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/messages', authMiddleware, async (req, res) => {
  try {
    const { toId, projectId, content } = req.body;
    if (!content) return res.status(400).json({ message: 'Content required' });
    const msg = await Message.create({ fromId: req.user.id, fromName: req.user.name, toId: toId || null, projectId: projectId || null, content });
    if (toId) await Notification.create({ userId: toId, type: 'message', icon: '💬', title: `New message from ${req.user.name}`, sub: content.slice(0, 60), read: false });
    res.status(201).json(fmt(msg));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/messages/broadcast', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { projectId, content } = req.body;
    if (!projectId || !content) return res.status(400).json({ message: 'projectId and content required' });
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const msg = await Message.create({ fromId: req.user.id, fromName: req.user.name + ' (Broadcast)', projectId, isBroadcast: true, content });
    for (const m of project.teamMembers) {
      const mu = await User.findOne({ email: m.email });
      if (mu) await Notification.create({ userId: mu._id, type: 'broadcast', icon: '📢', title: `Broadcast from Admin: ${project.name}`, sub: content.slice(0, 60), read: false });
    }
    res.status(201).json(fmt(msg));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ── Meetings ──────────────────────────────────────────────────────────────
router.get('/meetings', authMiddleware, async (req, res) => {
  try {
    res.json((await Meeting.find().sort({ date: 1, time: 1 })).map(fmt));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/meetings', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const meeting = await Meeting.create({ ...req.body, status: req.body.status || 'upcoming' });
    if (meeting.projectId) {
      const project = await Project.findById(meeting.projectId);
      if (project) {
        const projectEmails = new Set((project.teamMembers || []).map(m => m.email));
        for (const a of (meeting.attendees || [])) {
          if (!projectEmails.has(a.email)) continue;
          const mu = await User.findOne({ email: a.email });
          if (mu) await Notification.create({ userId: mu._id, type: 'meeting', icon: '🗓️', title: `Meeting scheduled: ${meeting.title}`, sub: `${meeting.date} at ${meeting.time} · ${project.name}`, read: false });
        }
      }
    }
    res.status(201).json(fmt(meeting));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.put('/meetings/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const meeting = await Meeting.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });
    res.json(fmt(meeting));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.delete('/meetings/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const meeting = await Meeting.findByIdAndDelete(req.params.id);
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ── Calendar Events ───────────────────────────────────────────────────────
router.get('/calendar-events', authMiddleware, async (req, res) => {
  try {
    res.json((await CalendarEvent.find().sort({ date: 1 })).map(fmt));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/calendar-events', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    res.status(201).json(fmt(await CalendarEvent.create(req.body)));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.delete('/calendar-events/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const event = await CalendarEvent.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
