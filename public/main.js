const apiBase = '/api/items';
const tableBody = document.querySelector('#items-table tbody');
const form = document.getElementById('item-form');
const nameInput = document.getElementById('name');
const descInput = document.getElementById('description');
const idInput = document.getElementById('item-id');
const saveBtn = document.getElementById('save-btn');
const cancelBtn = document.getElementById('cancel-btn');

async function fetchItems() {
  const res = await fetch(apiBase);
  const items = await res.json();
  render(items);
}

function render(items) {
  tableBody.innerHTML = '';
  if (!items.length) {
    tableBody.innerHTML = '<tr><td colspan="3" style="text-align:center;">No items found</td></tr>';
    return;
  }
  items.forEach(it => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(it.name)}</td>
      <td>${escapeHtml(it.description || '')}</td>
      <td>
        <button class="action-btn edit-btn" data-id="${it.id}">Edit</button>
        <button class="action-btn delete-btn" data-id="${it.id}">Delete</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });

  document.querySelectorAll('.edit-btn').forEach(btn => btn.addEventListener('click', onEdit));
  document.querySelectorAll('.delete-btn').forEach(btn => btn.addEventListener('click', onDelete));
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
}

async function onEdit(e) {
  const id = e.target.dataset.id;
  const res = await fetch(`${apiBase}/${id}`);
  if (!res.ok) return alert('Item not found');
  const item = await res.json();
  idInput.value = item.id;
  nameInput.value = item.name;
  descInput.value = item.description;
  saveBtn.textContent = 'Update Item';
  cancelBtn.classList.remove('hidden');
}

async function onDelete(e) {
  if (!confirm('Are you sure you want to delete this item?')) return;
  const id = e.target.dataset.id;
  const res = await fetch(`${apiBase}/${id}`, { method: 'DELETE' });
  if (res.ok) {
    showMessage('Item deleted successfully!');
    fetchItems();
  }
}

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const id = idInput.value;
  const payload = { name: nameInput.value.trim(), description: descInput.value.trim() };
  if (!payload.name) return alert('Name is required');
  const method = id ? 'PUT' : 'POST';
  const url = id ? `${apiBase}/${id}` : apiBase;

  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (res.ok) {
    showMessage(id ? 'Item updated successfully!' : 'Item added successfully!');
    resetForm();
    fetchItems();
  }
});

cancelBtn.addEventListener('click', resetForm);

function resetForm() {
  idInput.value = '';
  nameInput.value = '';
  descInput.value = '';
  saveBtn.textContent = 'Add Item';
  cancelBtn.classList.add('hidden');
}

function showMessage(msg) {
  const div = document.createElement('div');
  div.textContent = msg;
  div.className = 'toast';
  document.body.appendChild(div);
  setTimeout(() => div.remove(), 2000);
}

fetchItems();
