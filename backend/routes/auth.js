const router  = require('express').Router();
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const { User, Activity, Notification, Project } = require('../models');
const { JWT_SECRET, authMiddleware } = require('../middleware/auth');

const sign = (user) =>
  jwt.sign({ id: user._id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '24h' });

const safe = (user) => ({
  id: user._id, name: user.name, email: user.email,
  role: user.role, avatar: user.avatar, department: user.department,
  phone: user.phone, bio: user.bio, skills: user.skills,
  experience: user.experience, linkedin: user.linkedin, isNewUser: user.isNewUser,
});

// ── Login ─────────────────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' });
    res.json({ token: sign(user), user: safe(user) });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ── Register ──────────────────────────────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, department, phone, bio, skills, experience, linkedin } = req.body;
    if (!name?.trim())   return res.status(400).json({ message: 'Name is required' });
    if (!email?.trim())  return res.status(400).json({ message: 'Email is required' });
    if (!password || password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });

    if (await User.findOne({ email: email.toLowerCase() }))
      return res.status(400).json({ message: 'Email already registered' });

    const hashed   = await bcrypt.hash(password, 10);
    const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    const user = await User.create({
      name, email: email.toLowerCase(), password: hashed,
      role: 'member', avatar: initials,
      department: department || 'General',
      phone: phone || '', bio: bio || '',
      skills: Array.isArray(skills) ? skills : (skills ? skills.split(',').map(s => s.trim()).filter(Boolean) : []),
      experience: experience || '', linkedin: linkedin || '', isNewUser: true,
    });

    await Activity.create({ type: 'user_joined', message: `${name} joined Taskora`, userId: user._id });
    res.status(201).json({ token: sign(user), user: safe(user) });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ── Me ────────────────────────────────────────────────────────────────────
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(safe(user));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ── Update profile ────────────────────────────────────────────────────────
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { name, department, avatar, phone, bio, skills, experience, linkedin, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (newPassword) {
      if (!currentPassword) return res.status(400).json({ message: 'Current password required' });
      const valid = await bcrypt.compare(currentPassword, user.password);
      if (!valid) return res.status(400).json({ message: 'Current password is incorrect' });
      user.password = await bcrypt.hash(newPassword, 10);
    }
    if (name !== undefined)       user.name       = name;
    if (department !== undefined) user.department = department;
    if (avatar !== undefined)     user.avatar     = avatar;
    if (phone !== undefined)      user.phone      = phone;
    if (bio !== undefined)        user.bio        = bio;
    if (experience !== undefined) user.experience = experience;
    if (linkedin !== undefined)   user.linkedin   = linkedin;
    if (skills !== undefined)     user.skills     = Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim()).filter(Boolean);
    await user.save();
    if (name) {
      const projects = await Project.find({ 'teamMembers.id': req.user.id });
      for (const p of projects) {
        p.teamMembers.forEach(m => { if (m.id === req.user.id) m.name = name; });
        await p.save();
      }
    }
    const updated = await User.findById(req.user.id).select('-password');
    res.json(safe(updated));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
