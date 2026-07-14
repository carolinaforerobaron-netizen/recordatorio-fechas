const STORAGE_KEY = 'recordatorio-fechas:v1';

const CATEGORIES = {
  cumpleanos: { label: 'Cumpleaños', color: '#89346d', icon: '🎂' },
  cita: { label: 'Cita', color: '#17162f', icon: '📅' },
  pago: { label: 'Pago', color: '#ffb248', icon: '💳' },
  otro: { label: 'Otro', color: '#e8c475', icon: '📌' },
};

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

let fechas = loadFechas();

function loadFechas() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function saveFechas() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fechas));
}

function makeId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2);
}

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function computeOccurrence(entry, today) {
  if (entry.recurrente) {
    let year = today.getFullYear();
    let date = new Date(year, entry.mes - 1, entry.dia);
    if (date < today) {
      date = new Date(year + 1, entry.mes - 1, entry.dia);
    }
    const daysUntil = Math.round((date - today) / 86400000);
    return { date, daysUntil, isPast: false };
  }

  const year = entry.anio || today.getFullYear();
  const date = new Date(year, entry.mes - 1, entry.dia);
  const isPast = date < today;
  const daysUntil = Math.round((date - today) / 86400000);
  return { date, daysUntil, isPast };
}

function urgencyLabel(daysUntil) {
  if (daysUntil === 0) return 'Hoy';
  if (daysUntil === 1) return 'Mañana';
  return `Faltan ${daysUntil} días`;
}

function formatDate(date) {
  return `${String(date.getDate()).padStart(2, '0')} de ${MONTHS[date.getMonth()].toLowerCase()}`;
}

function buildCard(entry, occurrence) {
  const cat = CATEGORIES[entry.categoria] || CATEGORIES.otro;
  const card = document.createElement('div');
  card.className = 'card' + (occurrence.isPast ? ' pasada' : '');
  card.style.setProperty('--card-color', cat.color);
  card.dataset.id = entry.id;
  card.addEventListener('click', () => openForm(entry));

  const top = document.createElement('div');
  top.className = 'card-top';
  top.innerHTML = `<span class="card-cat-icon">${cat.icon}</span><span class="card-name">${escapeHtml(entry.nombre)}</span>`;
  card.appendChild(top);

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'card-delete';
  deleteBtn.title = 'Eliminar';
  deleteBtn.setAttribute('aria-label', 'Eliminar');
  deleteBtn.textContent = '×';
  deleteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    deleteEntryById(entry.id);
  });
  card.appendChild(deleteBtn);

  const dateLine = document.createElement('div');
  dateLine.className = 'card-date';
  let dateText = formatDate(occurrence.date);
  if (entry.categoria === 'cumpleanos' && entry.recurrente && entry.anio) {
    dateText += ` · cumple ${occurrence.date.getFullYear() - entry.anio} años`;
  }
  dateLine.textContent = dateText;
  card.appendChild(dateLine);

  if (entry.nota) {
    const note = document.createElement('div');
    note.className = 'card-note';
    note.textContent = entry.nota;
    card.appendChild(note);
  }

  const urgency = document.createElement('span');
  if (occurrence.isPast) {
    urgency.className = 'card-urgency';
    urgency.textContent = `Hace ${Math.abs(occurrence.daysUntil)} días`;
  } else {
    urgency.className = 'card-urgency' + (occurrence.daysUntil < 7 ? ' urgent' : '');
    urgency.textContent = urgencyLabel(occurrence.daysUntil);
  }
  card.appendChild(urgency);

  return card;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function render() {
  const today = startOfToday();
  const withOccurrence = fechas.map((entry) => ({ entry, occurrence: computeOccurrence(entry, today) }));

  const proximas = withOccurrence
    .filter((x) => !x.occurrence.isPast)
    .sort((a, b) => a.occurrence.daysUntil - b.occurrence.daysUntil);

  const pasadas = withOccurrence
    .filter((x) => x.occurrence.isPast)
    .sort((a, b) => b.occurrence.date - a.occurrence.date);

  const emptyState = document.getElementById('empty-state');
  const proximasSection = document.getElementById('proximas-section');
  const pasadasSection = document.getElementById('pasadas-section');

  if (fechas.length === 0) {
    emptyState.hidden = false;
    proximasSection.hidden = true;
    pasadasSection.hidden = true;
    return;
  }
  emptyState.hidden = true;

  const proximasList = document.getElementById('proximas-list');
  proximasList.innerHTML = '';
  if (proximas.length > 0) {
    proximasSection.hidden = false;
    proximas.forEach(({ entry, occurrence }) => proximasList.appendChild(buildCard(entry, occurrence)));
  } else {
    proximasSection.hidden = true;
  }

  const pasadasList = document.getElementById('pasadas-list');
  pasadasList.innerHTML = '';
  if (pasadas.length > 0) {
    pasadasSection.hidden = false;
    document.getElementById('pasadas-summary').textContent = `Pasadas (${pasadas.length})`;
    pasadas.forEach(({ entry, occurrence }) => pasadasList.appendChild(buildCard(entry, occurrence)));
  } else {
    pasadasSection.hidden = true;
  }
}

function populateSelects() {
  const diaSelect = document.getElementById('f-dia');
  for (let i = 1; i <= 31; i++) {
    const opt = document.createElement('option');
    opt.value = String(i);
    opt.textContent = String(i);
    diaSelect.appendChild(opt);
  }

  const mesSelect = document.getElementById('f-mes');
  MONTHS.forEach((name, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx + 1);
    opt.textContent = name;
    mesSelect.appendChild(opt);
  });
}

function updateAnioRequirement() {
  const recurrente = document.getElementById('f-recurrente').checked;
  const anioInput = document.getElementById('f-anio');
  const hint = document.getElementById('anio-hint');
  if (recurrente) {
    anioInput.required = false;
    hint.textContent = '(opcional)';
  } else {
    anioInput.required = true;
    hint.textContent = '(requerido)';
  }
}

function openForm(entry) {
  const overlay = document.getElementById('modal-overlay');
  const form = document.getElementById('form-fecha');
  form.reset();

  document.getElementById('f-id').value = entry ? entry.id : '';
  document.getElementById('form-title').textContent = entry ? 'Editar fecha' : 'Nueva fecha';
  document.getElementById('btn-delete').hidden = !entry;

  if (entry) {
    document.getElementById('f-nombre').value = entry.nombre;
    document.getElementById('f-dia').value = String(entry.dia);
    document.getElementById('f-mes').value = String(entry.mes);
    document.getElementById('f-anio').value = entry.anio || '';
    document.getElementById('f-categoria').value = entry.categoria;
    document.getElementById('f-recurrente').checked = !!entry.recurrente;
    document.getElementById('f-nota').value = entry.nota || '';
  } else {
    document.getElementById('f-dia').value = '1';
    document.getElementById('f-mes').value = '1';
    document.getElementById('f-categoria').value = 'cumpleanos';
    document.getElementById('f-recurrente').checked = true;
  }

  updateAnioRequirement();
  overlay.hidden = false;
}

function closeForm() {
  document.getElementById('modal-overlay').hidden = true;
}

function handleSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('f-id').value;
  const anioRaw = document.getElementById('f-anio').value;

  const entry = {
    id: id || makeId(),
    nombre: document.getElementById('f-nombre').value.trim(),
    dia: Number(document.getElementById('f-dia').value),
    mes: Number(document.getElementById('f-mes').value),
    anio: anioRaw ? Number(anioRaw) : null,
    categoria: document.getElementById('f-categoria').value,
    recurrente: document.getElementById('f-recurrente').checked,
    nota: document.getElementById('f-nota').value.trim(),
  };

  if (!entry.nombre) return;

  if (id) {
    const idx = fechas.findIndex((f) => f.id === id);
    if (idx !== -1) fechas[idx] = entry;
  } else {
    fechas.push(entry);
  }

  saveFechas();
  closeForm();
  render();
}

function deleteEntryById(id) {
  if (!id) return false;
  if (!confirm('¿Eliminar esta fecha?')) return false;
  fechas = fechas.filter((f) => f.id !== id);
  saveFechas();
  render();
  return true;
}

function handleDelete() {
  const id = document.getElementById('f-id').value;
  if (deleteEntryById(id)) closeForm();
}

function init() {
  populateSelects();

  document.querySelectorAll('[data-action="open-form"]').forEach((btn) =>
    btn.addEventListener('click', () => openForm(null))
  );
  document.querySelector('[data-action="close-form"]').addEventListener('click', closeForm);
  document.getElementById('btn-delete').addEventListener('click', handleDelete);
  document.getElementById('f-recurrente').addEventListener('change', updateAnioRequirement);
  document.getElementById('f-categoria').addEventListener('change', (e) => {
    if (e.target.value === 'cumpleanos') {
      document.getElementById('f-recurrente').checked = true;
      updateAnioRequirement();
    }
  });
  document.getElementById('form-fecha').addEventListener('submit', handleSubmit);
  document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'modal-overlay') closeForm();
  });

  render();
}

document.addEventListener('DOMContentLoaded', init);
