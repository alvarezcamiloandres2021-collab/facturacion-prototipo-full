const express = require('express');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

const USERS_FILE = path.join(__dirname, 'data', 'users.json');
const PRODUCTS_FILE = path.join(__dirname, 'data', 'products.json');
const SECRET_KEY = 'facturacion_secret_key';

function loadData(filePath) {
  if (!fs.existsSync(filePath)) return [];
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function saveData(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const users = loadData(USERS_FILE);
  const user = users.find(u => u.username === username && u.password === password && u.active);
  if (!user) return res.status(401).json({ message: 'Credenciales inválidas o usuario inactivo.' });
  const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY, { expiresIn: '1h' });
  res.json({ token, role: user.role });
});

function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(403).json({ message: 'Token no proporcionado.' });
  try {
    req.user = jwt.verify(token, SECRET_KEY);
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token inválido o expirado.' });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) return res.status(403).json({ message: 'Acceso denegado.' });
    next();
  };
}

app.get('/api/products', verifyToken, (req, res) => {
  const products = loadData(PRODUCTS_FILE);
  res.json(products);
});

app.post('/api/products', verifyToken, requireRole('admin'), (req, res) => {
  const products = loadData(PRODUCTS_FILE);
  const newProduct = { id: Date.now(), ...req.body };
  products.push(newProduct);
  saveData(PRODUCTS_FILE, products);
  res.json({ message: 'Producto agregado correctamente.', product: newProduct });
});

app.put('/api/products/:id', verifyToken, requireRole('admin'), (req, res) => {
  const products = loadData(PRODUCTS_FILE);
  const index = products.findIndex(p => p.id == req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Producto no encontrado.' });
  products[index] = { ...products[index], ...req.body };
  saveData(PRODUCTS_FILE, products);
  res.json({ message: 'Producto actualizado correctamente.' });
});

app.delete('/api/products/:id', verifyToken, requireRole('admin'), (req, res) => {
  const products = loadData(PRODUCTS_FILE).filter(p => p.id != req.params.id);
  saveData(PRODUCTS_FILE, products);
  res.json({ message: 'Producto eliminado correctamente.' });
});

app.post('/api/sales', verifyToken, requireRole('cashier'), (req, res) => {
  const { items, total } = req.body;
  res.json({ message: 'Venta registrada exitosamente.', items, total });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = 3000;
app.listen(PORT, () => console.log(`✅ Servidor corriendo en http://localhost:${PORT}`));