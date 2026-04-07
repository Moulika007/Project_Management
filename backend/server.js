require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const connect = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth',     require('./routes/auth'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/tasks',    require('./routes/tasks'));
app.use('/api/contacts', require('./routes/contacts'));
app.use('/api',          require('./routes/misc'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'Taskora API running' }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

connect()
  .then(() => app.listen(PORT, () => console.log(`🚀 Taskora API running on port ${PORT}`)))
  .catch(err => { console.error('❌ DB connection failed:', err.message); process.exit(1); });
