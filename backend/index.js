import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuid } from 'uuid';

const app = express();
const PORT = 8000;
const JWT_SECRET = 'supersecret-key'; // bisa diganti bebas

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

// Simpan data sementara di memori (tidak pakai DB dulu)
const users = [];
const items = [];

// Middleware cek token
function auth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Token tidak ada' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ message: 'Token tidak valid' });
  }
}

// ======== REGISTER ========
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ message: 'Semua field wajib diisi' });

  const exists = users.find(u => u.email === email);
  if (exists) return res.status(409).json({ message: 'Email sudah terdaftar' });

  const hash = await bcrypt.hash(password, 10);
  users.push({ id: uuid(), name, email, password: hash });
  res.status(201).json({ message: 'Registrasi berhasil' });
});

// ======== LOGIN ========
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user) return res.status(401).json({ message: 'Email atau password salah' });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ message: 'Email atau password salah' });

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '2h' });
  res.json({ token });
});

// ======== CRUD (Protected) ========

// Get items milik user login
app.get('/api/items', auth, (req, res) => {
  const myItems = items.filter(i => i.userId === req.user.userId);
  res.json(myItems);
});

// Tambah item
app.post('/api/items', auth, (req, res) => {
  const { title, description } = req.body;
  if (!title) return res.status(400).json({ message: 'Judul wajib diisi' });
  const item = { id: uuid(), title, description, userId: req.user.userId };
  items.push(item);
  res.status(201).json(item);
});

// Edit item
app.put('/api/items/:id', auth, (req, res) => {
  const { id } = req.params;
  const { title, description } = req.body;
  const idx = items.findIndex(i => i.id === id && i.userId === req.user.userId);
  if (idx === -1) return res.status(404).json({ message: 'Item tidak ditemukan' });
  items[idx] = { ...items[idx], title, description };
  res.json(items[idx]);
});

// Hapus item
app.delete('/api/items/:id', auth, (req, res) => {
  const { id } = req.params;
  const idx = items.findIndex(i => i.id === id && i.userId === req.user.userId);
  if (idx === -1) return res.status(404).json({ message: 'Item tidak ditemukan' });
  const deleted = items.splice(idx, 1)[0];
  res.json(deleted);
});

// Health check
app.get('/api', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => console.log(`Server jalan di http://localhost:${PORT}`));
