const router = require('express').Router();
const { Task, Project, Activity, Notification } = require('../models');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const fmt = (t) => { const o = t.toObject ? t.toObject() : t; return { ...o, id: o._id }; };

const recalcProgress = async (userId, projectId) => {
  // Recalc for the specific project (or all projects the user belongs to)
  const query = projectId
    ? { _id: projectId, 'teamMembers.id': userId.toString() }
    : { 'teamMembers.id': userId.toString() };
  const projects = await Project.find(query);
  for (const project of projects) {
    // Per-member progress
    const memberTasks = await Task.find({ projectId: project._id, assigneeId: userId });
    if (memberTasks.length) {
      const mDone   = memberTasks.filter(t => t.status === 'done').length;
      const mInProg = memberTasks.filter(t => t.status === 'in-progress' || t.status === 'review').length;
      const mProg   = Math.min(Math.round(((mDone * 100) + (mInProg * 50)) / memberTasks.length), 100);
      const mIdx    = project.teamMembers.findIndex(m => m.id === userId.toString());
      if (mIdx !== -1) project.teamMembers[mIdx].progress = mProg;
    }
    // Overall project progress based on ALL tasks in the project
    const allTasks = await Task.find({ projectId: project._id });
    if (allTasks.length) {
      const allDone   = allTasks.filter(t => t.status === 'done').length;
      const allInProg = allTasks.filter(t => t.status === 'in-progress' || t.status === 'review').length;
      project.progress = Math.min(Math.round(((allDone * 100) + (allInProg * 50)) / allTasks.length), 100);
    }
    await project.save();
  }
};

// GET
router.get('/', authMiddleware, async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { assigneeId: req.user.id };
    if (req.query.projectId) query.projectId = req.query.projectId;
    if (req.query.status)    query.status    = req.query.status;
    res.json((await Task.find(query).sort({ createdAt: -1 })).map(fmt));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// POST
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { title, description, projectId, assigneeId, status, priority, dueDate, tags } = req.body;
    if (!title) return res.status(400).json({ message: 'Title required' });
    const task = await Task.create({
      title, description: description || '',
      projectId: projectId || null, assigneeId: assigneeId || null,
      status: status || 'todo', priority: priority || 'medium',
      dueDate: dueDate || '', tags: tags || [],
    });
    await Activity.create({ type: 'task_created', message: `Task "${title}" was created`, userId: req.user.id });
    if (assigneeId) {
      const project = projectId ? await Project.findById(projectId) : null;
      await Notification.create({ userId: assigneeId, type: 'task_assigned', icon: '✅', title: `New task assigned: ${title}`, sub: project ? `Project: ${project.name}` : 'No project', read: false });
    }
    res.status(201).json(fmt(task));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// PUT
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (req.user.role !== 'admin' && task.assigneeId?.toString() !== req.user.id)
      return res.status(403).json({ message: 'You can only update your own tasks' });
    const update = req.user.role === 'admin' ? req.body : { status: req.body.status };
    Object.assign(task, update);
    await task.save();
    if (task.assigneeId) await recalcProgress(task.assigneeId, task.projectId);
    if (update.status === 'done') {
      const project = task.projectId ? await Project.findById(task.projectId) : null;
      await Activity.create({ type: 'task_completed', message: `Task "${task.title}" was completed by ${req.user.name}`, userId: req.user.id });
      const { User } = require('../models');
      const admins = await User.find({ role: 'admin' });
      for (const admin of admins) {
        await Notification.create({
          userId: admin._id, type: 'task_completed', icon: '✅',
          title: `Task completed: ${task.title}`,
          sub: `By ${req.user.name}${project ? ' · ' + project.name : ''}`,
          read: false,
        });
      }
    }
    res.json(fmt(task));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// DELETE
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
