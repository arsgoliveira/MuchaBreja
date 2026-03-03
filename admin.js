// Painel Administrativo - Mucha Breja
const MENU_FILE = 'data/menu.json';
const EVENTS_FILE = 'data/events.json';

// Configuração da API
const API_BASE = window.location.origin;
const USE_API = true; // Mude para false se não quiser usar API
const API_ENDPOINTS = {
  menu: '/api/save-menu.php',
  events: '/api/save-events.php'
};

// Para Node.js, use:
// const API_ENDPOINTS = {
//   menu: '/api/save-menu',
//   events: '/api/save-events'
// };

let menuData = [];
let eventsData = [];
let editingItemId = null;
let editingEventId = null;

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  setupTabs();
  loadMenuData();
  loadEventsData();
  setupFormHandlers();
  setupImagePreview();
});

// Tabs
function setupTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      
      // Remove active de todos
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      
      // Adiciona active no selecionado
      btn.classList.add('active');
      document.getElementById(`${tab}-tab`).classList.add('active');
    });
  });
}

// Carregar dados
async function loadMenuData() {
  try {
    const response = await fetch(MENU_FILE);
    menuData = await response.json();
    renderMenuItems();
  } catch (e) {
    console.error('Erro ao carregar cardápio:', e);
    menuData = [];
  }
}

async function loadEventsData() {
  try {
    const response = await fetch(EVENTS_FILE);
    eventsData = await response.json();
    renderEvents();
  } catch (e) {
    console.error('Erro ao carregar eventos:', e);
    eventsData = [];
  }
}

// Handlers de formulários
function setupFormHandlers() {
  document.getElementById('menuForm').addEventListener('submit', (e) => {
    e.preventDefault();
    saveMenuItem();
  });

  document.getElementById('eventForm').addEventListener('submit', (e) => {
    e.preventDefault();
    saveEvent();
  });
}

// Preview de imagem
function setupImagePreview() {
  const imageInput = document.getElementById('itemImage');
  const preview = document.getElementById('imagePreview');
  
  imageInput.addEventListener('input', () => {
    const url = imageInput.value.trim();
    if (url) {
      preview.src = url;
      preview.classList.add('show');
      preview.onerror = () => {
        preview.classList.remove('show');
      };
    } else {
      preview.classList.remove('show');
    }
  });
}

// Salvar item do cardápio
async function saveMenuItem() {
  const item = {
    category: document.getElementById('itemCategory').value,
    name: document.getElementById('itemName').value,
    price: parseFloat(document.getElementById('itemPrice').value),
    size: document.getElementById('itemSize').value || undefined,
    description: document.getElementById('itemDescription').value || undefined,
    image: document.getElementById('itemImage').value.trim() || undefined
  };

  if (editingItemId !== null) {
    // Editar item existente
    menuData[editingItemId] = item;
    editingItemId = null;
  } else {
    // Adicionar novo item
    menuData.push(item);
  }

  renderMenuItems();
  resetForm();

  // Salvar via API se habilitado
  if (USE_API) {
    try {
      await saveMenuToAPI();
      showNotification('Item salvo e sincronizado com sucesso!', 'success');
    } catch (error) {
      console.error('Erro ao salvar via API:', error);
      showNotification('Item salvo localmente. Erro ao sincronizar com servidor.', 'warning');
    }
  } else {
    showNotification('Item salvo localmente! Lembre-se de exportar o JSON.', 'info');
  }
}

// Salvar evento
async function saveEvent() {
  const event = {
    date: document.getElementById('eventDate').value,
    title: document.getElementById('eventTitle').value,
    time: document.getElementById('eventTime').value || undefined,
    type: document.getElementById('eventType').value || undefined,
    price: document.getElementById('eventPrice').value || undefined,
    description: document.getElementById('eventDescription').value || undefined,
    image: document.getElementById('eventImage').value || undefined,
    link: document.getElementById('eventLink').value.trim() || undefined
  };

  if (editingEventId !== null) {
    eventsData[editingEventId] = event;
    editingEventId = null;
  } else {
    eventsData.push(event);
  }

  renderEvents();
  document.getElementById('eventForm').reset();

  // Salvar via API se habilitado
  if (USE_API) {
    try {
      await saveEventsToAPI();
      showNotification('Evento salvo e sincronizado com sucesso!', 'success');
    } catch (error) {
      console.error('Erro ao salvar via API:', error);
      showNotification('Evento salvo localmente. Erro ao sincronizar com servidor.', 'warning');
    }
  } else {
    showNotification('Evento salvo localmente! Lembre-se de exportar o JSON.', 'info');
  }
}

// Renderizar itens do cardápio
function renderMenuItems() {
  const container = document.getElementById('menuItems');
  
  if (menuData.length === 0) {
    container.innerHTML = '<div style="padding: 40px; text-align: center; color: #999;">Nenhum item cadastrado</div>';
    return;
  }

  container.innerHTML = `
    <div class="item-row" style="background: #f8f9fa; font-weight: 600; border-bottom: 2px solid #ddd;">
      <div>Imagem</div>
      <div>Nome</div>
      <div>Categoria</div>
      <div>Preço</div>
      <div>Tamanho</div>
      <div style="text-align: center;">Ações</div>
    </div>
    ${menuData.map((item, index) => `
      <div class="item-row">
        <div class="item-image">
          ${item.image ? `<img src="${item.image}" alt="${item.name}" onerror="this.parentElement.innerHTML='<i class=\\'fa-solid fa-image\\'></i>'">` : '<i class="fa-solid fa-image"></i>'}
        </div>
        <div>
          <strong>${item.name}</strong>
          ${item.description ? `<br><small style="color: #666;">${item.description.substring(0, 50)}...</small>` : ''}
        </div>
        <div><span style="background: #FFD100; padding: 4px 8px; border-radius: 4px; font-size: 12px;">${item.category}</span></div>
        <div><strong>R$ ${item.price.toFixed(2).replace('.', ',')}</strong></div>
        <div>${item.size || '-'}</div>
        <div class="item-actions">
          <button class="btn btn-sm btn-primary" onclick="editMenuItem(${index})">
            <i class="fa-solid fa-edit"></i>
          </button>
          <button class="btn btn-sm btn-danger" onclick="deleteMenuItem(${index})">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    `).join('')}
  `;
}

// Renderizar eventos
function renderEvents() {
  const container = document.getElementById('eventsList');
  
  if (eventsData.length === 0) {
    container.innerHTML = '<div style="padding: 40px; text-align: center; color: #999;">Nenhum evento cadastrado</div>';
    return;
  }

  container.innerHTML = eventsData.map((event, index) => `
    <div class="item-row">
      <div>
        <strong>${event.title}</strong>
        <br><small style="color: #666;">${new Date(event.date).toLocaleDateString('pt-BR')} ${event.time || ''}</small>
      </div>
      <div>${event.type || '-'}</div>
      <div>${event.price || 'Grátis'}</div>
      <div class="item-actions">
        <button class="btn btn-sm btn-primary" onclick="editEvent(${index})">
          <i class="fa-solid fa-edit"></i>
        </button>
        <button class="btn btn-sm btn-danger" onclick="deleteEvent(${index})">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
    </div>
  `).join('');
}

// Editar item
function editMenuItem(index) {
  const item = menuData[index];
  editingItemId = index;
  
  document.getElementById('itemCategory').value = item.category;
  document.getElementById('itemName').value = item.name;
  document.getElementById('itemPrice').value = item.price;
  document.getElementById('itemSize').value = item.size || '';
  document.getElementById('itemDescription').value = item.description || '';
  document.getElementById('itemImage').value = item.image || '';
  
  if (item.image) {
    document.getElementById('imagePreview').src = item.image;
    document.getElementById('imagePreview').classList.add('show');
  }
  
  document.getElementById('menuForm').scrollIntoView({ behavior: 'smooth' });
}

// Editar evento
function editEvent(index) {
  const event = eventsData[index];
  editingEventId = index;
  
  document.getElementById('eventDate').value = event.date;
  document.getElementById('eventTitle').value = event.title;
  document.getElementById('eventTime').value = event.time || '';
  document.getElementById('eventType').value = event.type || '';
  document.getElementById('eventPrice').value = event.price || '';
  document.getElementById('eventDescription').value = event.description || '';
  document.getElementById('eventImage').value = event.image || '';
  document.getElementById('eventLink').value = event.link || '';
  
  document.getElementById('eventForm').scrollIntoView({ behavior: 'smooth' });
}

// Deletar item
async function deleteMenuItem(index) {
  if (confirm('Tem certeza que deseja excluir este item?')) {
    menuData.splice(index, 1);
    renderMenuItems();
    
    if (USE_API) {
      try {
        await saveMenuToAPI();
        showNotification('Item excluído e sincronizado!', 'success');
      } catch (error) {
        showNotification('Item excluído localmente. Erro ao sincronizar.', 'warning');
      }
    } else {
      showNotification('Item excluído! Lembre-se de exportar o JSON.', 'info');
    }
  }
}

// Deletar evento
async function deleteEvent(index) {
  if (confirm('Tem certeza que deseja excluir este evento?')) {
    eventsData.splice(index, 1);
    renderEvents();
    
    if (USE_API) {
      try {
        await saveEventsToAPI();
        showNotification('Evento excluído e sincronizado!', 'success');
      } catch (error) {
        showNotification('Evento excluído localmente. Erro ao sincronizar.', 'warning');
      }
    } else {
      showNotification('Evento excluído! Lembre-se de exportar o JSON.', 'info');
    }
  }
}

// Resetar formulário
function resetForm() {
  document.getElementById('menuForm').reset();
  document.getElementById('imagePreview').classList.remove('show');
  editingItemId = null;
}

// Exportar
function exportMenu() {
  const dataStr = JSON.stringify(menuData, null, 2);
  downloadJSON(dataStr, 'menu.json');
}

function exportEvents() {
  const dataStr = JSON.stringify(eventsData, null, 2);
  downloadJSON(dataStr, 'events.json');
}

function downloadJSON(data, filename) {
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Importar
function importData() {
  const fileInput = document.getElementById('importFile');
  const type = document.getElementById('importType').value;
  
  if (!fileInput.files[0]) {
    alert('Selecione um arquivo!');
    return;
  }
  
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      
      if (type === 'menu') {
        menuData = data;
        renderMenuItems();
        showNotification('Cardápio importado com sucesso!');
      } else {
        eventsData = data;
        renderEvents();
        showNotification('Eventos importados com sucesso!');
      }
    } catch (err) {
      alert('Erro ao importar arquivo. Verifique se é um JSON válido.');
    }
  };
  reader.readAsText(fileInput.files[0]);
}

// Carregar do Google Sheets
async function loadFromSheets() {
  const url = document.getElementById('sheetsUrl').value.trim();
  
  if (!url) {
    alert('Digite a URL da planilha!');
    return;
  }
  
  try {
    // Converter URL do Google Sheets para JSON
    const jsonUrl = url.replace('/edit#gid=', '/export?format=csv&gid=');
    
    const response = await fetch(jsonUrl);
    const csv = await response.text();
    const data = csvToJson(csv);
    
    menuData = data;
    renderMenuItems();
    showNotification('Dados carregados do Google Sheets!');
  } catch (e) {
    alert('Erro ao carregar do Google Sheets. Verifique a URL.');
    console.error(e);
  }
}

// Converter CSV para JSON
function csvToJson(csv) {
  const lines = csv.split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  
  return lines.slice(1).filter(line => line.trim()).map(line => {
    const values = line.split(',');
    const item = {};
    
    headers.forEach((header, index) => {
      const value = values[index]?.trim() || '';
      if (value) {
        if (header.toLowerCase() === 'price' || header.toLowerCase() === 'preço') {
          item.price = parseFloat(value.replace(',', '.'));
        } else {
          item[header.toLowerCase()] = value;
        }
      }
    });
    
    return item;
  });
}

// Salvar cardápio via API
async function saveMenuToAPI() {
  const endpoint = API_BASE + API_ENDPOINTS.menu;
  
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ items: menuData })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Erro ao salvar');
  }

  return await response.json();
}

// Salvar eventos via API
async function saveEventsToAPI() {
  const endpoint = API_BASE + API_ENDPOINTS.events;
  
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ events: eventsData })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Erro ao salvar');
  }

  return await response.json();
}

// Notificações
function showNotification(message, type = 'success') {
  const colors = {
    success: '#4CAF50',
    warning: '#FF9800',
    error: '#f44336',
    info: '#2196F3'
  };

  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${colors[type] || colors.success};
    color: white;
    padding: 16px 24px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    z-index: 10000;
    animation: slideIn 0.3s ease;
    max-width: 400px;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Adicionar estilos de animação
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(400px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(400px); opacity: 0; }
  }
`;
document.head.appendChild(style);
