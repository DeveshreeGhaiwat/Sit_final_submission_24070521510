/*
 Simple Express backend storing data in a JSON file using lowdb.
 Endpoints:
 - POST /api/auth/signup  { name, email, password }
 - POST /api/auth/login   { email, password } -> returns token
 - GET  /api/donations    -> public list
 - POST /api/donations    -> protected, add donation { amount, message } (Authorization: Bearer <token>)
*/
const express = require('express');
const cors = require('cors');
const { Low, JSONFile } = require('lowdb');
const { nanoid } = require('nanoid');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

const DB_FILE = path.join(__dirname, 'db.json');
if(!fs.existsSync(DB_FILE)){
  fs.writeFileSync(DB_FILE, JSON.stringify({ users: [], donations: [] }, null, 2));
}
const adapter = new JSONFile(DB_FILE);
const db = new Low(adapter);

const JWT_SECRET = 'change_this_secret_in_production';
const SALT_ROUNDS = 10;

async function init(){
  await db.read();
  db.data = db.data || { users: [], donations: [] };
  await db.write();
}
init();

// Signup
app.post('/api/auth/signup', async (req, res) => {
  await db.read();
  const { name, email, password } = req.body || {};
  if(!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });
  const exists = db.data.users.find(u=>u.email.toLowerCase() === email.toLowerCase());
  if(exists) return res.status(400).json({ message: 'Email already registered' });
  const hashed = await bcrypt.hash(password, SALT_ROUNDS);
  const user = { id: nanoid(), name, email: email.toLowerCase(), password: hashed, createdAt: new Date().toISOString() };
  db.data.users.push(user);
  await db.write();
  res.json({ id: user.id, name: user.name, email: user.email });
});

// Login
app.post('/api/auth/login', async (req, res) => {
  await db.read();
  const { email, password } = req.body || {};
  const user = db.data.users.find(u=>u.email === (email||'').toLowerCase());
  if(!user) return res.status(400).json({ message: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password);
  if(!ok) return res.status(400).json({ message: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

// Public donations list
app.get('/api/donations', async (req, res) => {
  await db.read();
  res.json(db.data.donations || []);
});

// Protect middleware
function authMiddleware(req, res, next){
  const header = req.headers.authorization || '';
  if(!header.startsWith('Bearer ')) return res.status(401).json({ message: 'Unauthorized' });
  const token = header.slice(7);
  try{
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch(err){
    return res.status(401).json({ message: 'Invalid token' });
  }
}

// Add donation (protected)
app.post('/api/donations', authMiddleware, async (req, res) => {
  await db.read();
  const { amount, message } = req.body || {};
  if(!amount || isNaN(amount) || Number(amount) <= 0) return res.status(400).json({ message: 'Invalid amount' });
  const donation = { id: nanoid(), amount: Number(amount), message: message||'', userId: req.user.id, name: req.user.name, email: req.user.email, date: new Date().toISOString() };
  db.data.donations.unshift(donation);
  await db.write();
  res.json(donation);
});

// Simple status
app.get('/api/status', (req, res)=> res.json({ ok:true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log('Donation API running on port', PORT));
