const API_URL = 'http://localhost:3000/api';
let token = '';
let role = '';

document.getElementById('login-btn').addEventListener('click', async () => {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  const res = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });

  const data = await res.json();
  if (res.ok) {
    token = data.token;
    role = data.role;
    document.getElementById('login-section').style.display = 'none';
    if (role === 'admin') {
      document.getElementById('admin-section').style.display = 'block';
      loadProducts();
    } else if (role === 'cashier') {
      document.getElementById('cashier-section').style.display = 'block';
    }
  } else {
    document.getElementById('login-message').textContent = data.message;
  }
});

async function loadProducts() {
  const res = await fetch(`${API_URL}/products`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const products = await res.json();
  const list = document.getElementById('product-list');
  list.innerHTML = '';
  products.forEach(p => {
    const li = document.createElement('li');
    li.textContent = `${p.nombre || p.name} - $${p.precio || p.price}`;
    list.appendChild(li);
  });
}

async function addProduct() {
  const name = document.getElementById('prod-name').value;
  const price = parseFloat(document.getElementById('prod-price').value);
  const res = await fetch(`${API_URL}/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ nombre: name, precio: price })
  });
  const data = await res.json();
  alert(data.message);
  loadProducts();
}

async function registerSale() {
  const items = JSON.parse(document.getElementById('sale-items').value);
  const total = parseFloat(document.getElementById('sale-total').value);
  const res = await fetch(`${API_URL}/sales`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ items, total })
  });
  const data = await res.json();
  document.getElementById('sale-message').textContent = data.message;
}

function logout() {
  token = '';
  role = '';
  document.getElementById('login-section').style.display = 'block';
  document.getElementById('admin-section').style.display = 'none';
  document.getElementById('cashier-section').style.display = 'none';
}