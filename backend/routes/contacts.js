const router = require('express').Router();
const bcrypt  = require('bcryptjs');
const { Contact, User, Activity, Notification } = require('../models');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const fmt = c => { const o = c.toObject ? c.toObject() : c; return { ...o, id: o._id }; };
const generatePassword = () => `taskora${Math.floor(1000 + Math.random() * 9000)}`;

// GET
router.get('/', authMiddleware, async (req, res) => {
  try {
    res.json((await Contact.find().sort({ createdAt: -1 })).map(fmt));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// POST
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, email, phone, company, role, status, notes } = req.body;
    if (!name || !email) return res.status(400).json({ message: 'Name and email required' });
    const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    const contact  = await Contact.create({ name, email, phone: phone || '', company: company || '', role: role || '', status: status || 'active', notes: notes || '', avatar: initials });
    await Activity.create({ type: 'contact_added', message: `Contact "${name}" was added`, userId: req.user.id });

    // Auto-create member account if not exists
    const existing = await User.findOne({ email: email.toLowerCase() });
    let plainPassword = null;
    if (!existing) {
      plainPassword = generatePassword();
      const hashed  = await bcrypt.hash(plainPassword, 10);
      await User.create({ name, email: email.toLowerCase(), password: hashed, role: 'member', avatar: initials, department: company || 'General', isNewUser: true });
    }
    res.status(201).json({ ...fmt(contact), accountCreated: !existing, plainPassword });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// PUT
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const contact = await Contact.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!contact) return res.status(404).json({ message: 'Contact not found' });
    res.json(fmt(contact));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// DELETE
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);
    if (!contact) return res.status(404).json({ message: 'Contact not found' });
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
