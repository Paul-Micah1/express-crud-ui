// server.js
const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
const DATA_FILE = path.join(__dirname, 'data.json');

// helper: read & write data.json
async function readData() {
  try {
    const txt = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(txt || '[]');
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}
async function writeData(arr) {
  await fs.writeFile(DATA_FILE, JSON.stringify(arr, null, 2), 'utf8');
}

// serve frontend
app.use(express.static(path.join(__dirname, 'public')));

// CRUD endpoints

// READ all
app.get('/api/items', async (req, res) => {
  const items = await readData();
  res.json(items);
});

// READ one
app.get('/api/items/:id', async (req, res) => {
  const items = await readData();
  const item = items.find(i => i.id === req.params.id);
  if (!item) return res.status(404).json({ message: 'Not found' });
  res.json(item);
});

// CREATE
app.post('/api/items', async (req, res) => {
  const items = await readData();
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ message: 'name is required' });
  const id = Date.now().toString(); // simple id
  const newItem = { id, name, description: description || '' };
  items.push(newItem);
  await writeData(items);
  res.status(201).json(newItem);
});

// UPDATE
app.put('/api/items/:id', async (req, res) => {
  const items = await readData();
  const idx = items.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Not found' });
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ message: 'name is required' });
  items[idx] = { ...items[idx], name, description: description || '' };
  await writeData(items);
  res.json(items[idx]);
});

// DELETE
app.delete('/api/items/:id', async (req, res) => {
  let items = await readData();
  const idx = items.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Not found' });
  const removed = items.splice(idx, 1)[0];
  await writeData(items);
  res.json(removed);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
