// CONFIGURAÇÕES
const GOOMER_URL = "https://mucha-breja.goomer.app";
const WHATS_NUMBER = "551332611291";
const WHATS_MSG = "Olá! Quero fazer um pedido no Mucha Breja Rock Pub.";
const EVENTS_URL = "data/events.json";
const MENU_URL = "data/menu.json";

// Estado do Carrinho
let cart = JSON.parse(localStorage.getItem('muchabreja_cart')) || [];

// Elementos DOM
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const cartBtn = document.getElementById('cartBtn');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const cartClose = document.getElementById('cartClose');
const cartItems = document.getElementById('cartItems');
const cartBadge = document.getElementById('cartBadge');
const cartTotal = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');

// Header/Nav
navToggle?.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
});

// Fechar menu ao clicar em link
document.querySelectorAll('.nav-menu a').forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Links dinâmicos
const waHref = `https://wa.me/${WHATS_NUMBER}?text=${encodeURIComponent(WHATS_MSG)}`;
document.getElementById('wa').href = waHref;
document.getElementById('whatsFooter').href = waHref;
document.getElementById('goomerLink').href = GOOMER_URL;
document.getElementById('goomerDelivery').href = GOOMER_URL;

// WhatsApp Delivery
document.getElementById('waDelivery').href = waHref;

// Carrinho - Abrir/Fechar
cartBtn?.addEventListener('click', () => {
  cartSidebar.classList.add('open');
  cartOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
});

cartClose?.addEventListener('click', closeCart);
cartOverlay?.addEventListener('click', closeCart);

function closeCart() {
  cartSidebar.classList.remove('open');
  cartOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

// Sistema de Carrinho
function addToCart(item) {
  const existingItem = cart.find(cartItem => cartItem.id === item.id);
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...item, quantity: 1 });
  }
  
  saveCart();
  updateCartUI();
  showNotification('Item adicionado ao carrinho!');
}

function removeFromCart(itemId) {
  cart = cart.filter(item => item.id !== itemId);
  saveCart();
  updateCartUI();
  showNotification('Item removido do carrinho!');
}

function updateQuantity(itemId, change) {
  const item = cart.find(cartItem => cartItem.id === itemId);
  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    saveCart();
    updateCartUI();
  }
}

function saveCart() {
  localStorage.setItem('muchabreja_cart', JSON.stringify(cart));
}

function getCartTotal() {
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function updateCartUI() {
  const total = getCartTotal();
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  cartBadge.textContent = itemCount;
  cartBadge.style.display = itemCount > 0 ? 'flex' : 'none';
  cartTotal.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
  checkoutBtn.disabled = cart.length === 0;
  
  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <i class="fa-solid fa-cart-shopping"></i>
        <p>Seu carrinho está vazio</p>
      </div>
    `;
  } else {
    cartItems.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name} ${item.size ? `· ${item.size}` : ''}</div>
          <div class="cart-item-price">R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</div>
          <div class="cart-item-controls">
            <div class="cart-item-qty">
              <button onclick="updateQuantity('${item.id}', -1)">-</button>
              <span>${item.quantity}</span>
              <button onclick="updateQuantity('${item.id}', 1)">+</button>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart('${item.id}')">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }
}

// Checkout via WhatsApp
checkoutBtn?.addEventListener('click', () => {
  if (cart.length === 0) return;
  
  const total = getCartTotal();
  let message = `🍺 *PEDIDO - MUCHA BREJA ROCK PUB*\n\n`;
  message += `*Itens do pedido:*\n\n`;
  
  cart.forEach((item, index) => {
    message += `${index + 1}. ${item.name}${item.size ? ` (${item.size})` : ''}\n`;
    message += `   Qtd: ${item.quantity}x - R$ ${item.price.toFixed(2).replace('.', ',')}\n`;
    message += `   Subtotal: R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}\n\n`;
  });
  
  message += `*TOTAL: R$ ${total.toFixed(2).replace('.', ',')}*\n\n`;
  message += `Por favor, confirme o pedido e informe o endereço de entrega.`;
  
  const whatsappUrl = `https://wa.me/${WHATS_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank');
});

// Notificações
function showNotification(message) {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    background: var(--yellow);
    color: #000;
    padding: 16px 24px;
    border-radius: 8px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
    z-index: 10000;
    animation: slideIn 0.3s ease;
    font-weight: 600;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Adicionar animações CSS
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

// -------- Feed de Eventos (Estilo Instagram) --------
async function loadFeed() {
  try {
    const res = await fetch(EVENTS_URL);
    const events = await res.json();
    events.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    const container = document.getElementById('feedContainer');
    if (!container) return;
    
    container.innerHTML = events.map(ev => {
      const date = new Date(ev.date);
      const imageMap = {
        'arraia': 'assets/img/arraia.jpg',
        'caldo': 'assets/img/caldo.jpg',
        'emsantos': 'assets/img/emsantos.jpg',
        'futrock': 'assets/img/futrock.jpg',
        'sextarock': 'assets/img/sextarock.jpg',
        'projeto': 'assets/img/projeto.jpg'
      };
      
      const imageKey = ev.image || 'hero';
      const imageUrl = imageMap[imageKey] || 'assets/img/hero.jpg';
      
      return `
        <article class="feed-post">
          <div class="feed-post-header">
            <img src="assets/img/logo.jpg" alt="Mucha Breja" class="feed-post-avatar">
            <div class="feed-post-info">
              <h3>Mucha Breja Rock Pub</h3>
              <p>${date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
          </div>
          <img src="${imageUrl}" alt="${ev.title}" class="feed-post-image" loading="lazy">
          <div class="feed-post-content">
            <div class="feed-post-actions">
              <i class="fa-regular fa-heart"></i>
              <i class="fa-regular fa-comment"></i>
              <i class="fa-regular fa-share-from-square"></i>
            </div>
            <div class="feed-post-text">
              <strong>${ev.title}</strong><br>
              ${ev.time ? `🕐 ${ev.time}` : ''} ${ev.type ? `· ${ev.type}` : ''}<br>
              ${ev.price ? `💰 ${ev.price}` : '🎫 Entrada gratuita'}<br>
              ${ev.description || ''}
            </div>
            ${ev.link ? `<a href="${ev.link}" target="_blank" class="btn btn-outline" style="margin-top: 12px; display: inline-block;">Saiba mais</a>` : ''}
            <div class="feed-post-date">${date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          </div>
        </article>
      `;
    }).join('');
    
    // Adicionar interatividade aos likes
    container.querySelectorAll('.feed-post-actions .fa-heart').forEach(heart => {
      heart.addEventListener('click', function() {
        this.classList.toggle('fa-regular');
        this.classList.toggle('fa-solid');
        if (this.classList.contains('fa-solid')) {
          this.style.color = '#dc2743';
        } else {
          this.style.color = '';
        }
      });
    });
  } catch (e) {
    console.error('Erro ao carregar feed', e);
  }
}

// -------- Cardápio --------
let MENU_CACHE = [];

async function loadMenu() {
  try {
    const res = await fetch(MENU_URL);
    const items = await res.json();
    MENU_CACHE = items.map((item, index) => ({
      ...item,
      id: `item-${index}`,
      image: item.image || null
    }));
    renderMenu('tudo');
  } catch (e) {
    console.error('Erro ao carregar cardápio', e);
  }
}

function renderMenu(category) {
  const grid = document.getElementById('menuGrid');
  if (!grid) return;
  
  const filtered = category === 'tudo' 
    ? MENU_CACHE 
    : MENU_CACHE.filter(i => i.category === category);
  
  grid.innerHTML = filtered.map((item, index) => `
    <article class="menu-card">
      <div class="menu-card-image">
        <i class="fa-solid ${iconFor(item.category)}"></i>
      </div>
      <div class="menu-card-body">
        <div class="menu-card-header">
          <h3 class="menu-card-title">${item.name}</h3>
          <div class="menu-card-price">R$ ${Number(item.price).toFixed(2).replace('.', ',')}</div>
        </div>
        ${item.size ? `<span class="menu-card-size">${item.size}</span>` : ''}
        ${item.description ? `<p class="menu-card-description">${item.description}</p>` : ''}
        <div class="menu-card-actions">
          <button class="btn-add-cart" data-item-id="${item.id}">
            <i class="fa-solid fa-cart-plus"></i> Adicionar
          </button>
        </div>
      </div>
    </article>
  `).join('');
  
  // Adicionar event listeners aos botões
  grid.querySelectorAll('.btn-add-cart').forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      addToCart(filtered[idx]);
    });
  });
}

function iconFor(cat) {
  switch (cat) {
    case 'cervejas': return 'fa-beer-mug-empty';
    case 'burgers': return 'fa-burger';
    case 'drinks': return 'fa-martini-glass-citrus';
    default: return 'fa-utensils';
  }
}

// Filtros do cardápio
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderMenu(btn.dataset.cat);
  });
});

// Galeria - Lightbox simples
document.querySelectorAll('.gallery-item').forEach(item => {
  item.addEventListener('click', function() {
    const img = this.querySelector('img');
    if (img) {
      const lightbox = document.createElement('div');
      lightbox.style.cssText = `
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,0.95);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      `;
      const lightboxImg = document.createElement('img');
      lightboxImg.src = img.src;
      lightboxImg.style.cssText = `
        max-width: 90%;
        max-height: 90%;
        object-fit: contain;
        border-radius: 8px;
      `;
      lightbox.appendChild(lightboxImg);
      document.body.appendChild(lightbox);
      document.body.style.overflow = 'hidden';
      
      lightbox.addEventListener('click', () => {
        lightbox.remove();
        document.body.style.overflow = '';
      });
    }
  });
});

// -------- Banner de Divulgação Automático --------
let currentPromoIndex = 0;
let promoEvents = [];

async function loadPromoBanner() {
  try {
    const res = await fetch(EVENTS_URL);
    const events = await res.json();
    
    // Filtrar apenas eventos futuros
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    promoEvents = events
      .map(ev => ({
        ...ev,
        dateObj: new Date(ev.date)
      }))
      .filter(ev => ev.dateObj >= today)
      .sort((a, b) => a.dateObj - b.dateObj); // Ordenar por data mais próxima
    
    // Se não houver eventos futuros, mostrar os mais recentes
    if (promoEvents.length === 0) {
      promoEvents = events
        .map(ev => ({
          ...ev,
          dateObj: new Date(ev.date)
        }))
        .sort((a, b) => b.dateObj - a.dateObj)
        .slice(0, 3);
    }
    
    if (promoEvents.length > 0) {
      showPromoBanner();
      updatePromoBanner(0);
      
      // Rotação automática a cada 8 segundos
      if (promoEvents.length > 1) {
        setInterval(() => {
          currentPromoIndex = (currentPromoIndex + 1) % promoEvents.length;
          updatePromoBanner(currentPromoIndex);
        }, 8000);
      }
    }
  } catch (e) {
    console.error('Erro ao carregar banner de promoção', e);
    // Tentar buscar do Instagram se configurado
    tryLoadInstagramPromo();
  }
}

function showPromoBanner() {
  const banner = document.getElementById('promoBanner');
  if (banner && promoEvents.length > 0) {
    // Verificar se o usuário fechou o banner antes
    const bannerClosed = sessionStorage.getItem('promoBannerClosed');
    if (!bannerClosed) {
      banner.style.display = 'block';
      banner.classList.add('active');
    }
  }
}

function updatePromoBanner(index) {
  if (index >= promoEvents.length) return;
  
  const event = promoEvents[index];
  const banner = document.getElementById('promoBanner');
  if (!banner) return;
  
  const titleEl = document.getElementById('promoTitle');
  const detailsEl = document.getElementById('promoDetails');
  const imageEl = document.getElementById('promoImage');
  const linkEl = document.getElementById('promoLink');
  const indicatorsEl = document.getElementById('promoIndicators');
  
  if (titleEl) {
    titleEl.textContent = event.title;
  }
  
  if (detailsEl) {
    const date = new Date(event.date);
    const dateStr = date.toLocaleDateString('pt-BR', { 
      weekday: 'short', 
      day: 'numeric', 
      month: 'short' 
    });
    
    let details = `<i class="fa-solid fa-calendar-days"></i> ${dateStr}`;
    if (event.time) {
      details += ` <i class="fa-solid fa-clock"></i> ${event.time}`;
    }
    if (event.price) {
      details += ` <i class="fa-solid fa-ticket"></i> ${event.price}`;
    } else {
      details += ` <i class="fa-solid fa-gift"></i> Grátis`;
    }
    detailsEl.innerHTML = details;
  }
  
  if (imageEl) {
    const imageMap = {
      'arraia': 'assets/img/arraia.jpg',
      'caldo': 'assets/img/caldo.jpg',
      'emsantos': 'assets/img/emsantos.jpg',
      'futrock': 'assets/img/futrock.jpg',
      'sextarock': 'assets/img/sextarock.jpg',
      'projeto': 'assets/img/projeto.jpg'
    };
    
    const imageKey = event.image || 'hero';
    const imageUrl = imageMap[imageKey] || 'assets/img/hero.jpg';
    imageEl.innerHTML = `<img src="${imageUrl}" alt="${event.title}" loading="lazy">`;
  }
  
  if (linkEl) {
    linkEl.href = event.link || 'https://www.instagram.com/muchabreja/';
  }
  
  if (indicatorsEl && promoEvents.length > 1) {
    indicatorsEl.innerHTML = promoEvents.map((_, i) => `
      <div class="promo-indicator ${i === index ? 'active' : ''}" 
           onclick="goToPromo(${i})"></div>
    `).join('');
  }
}

function goToPromo(index) {
  currentPromoIndex = index;
  updatePromoBanner(index);
}

// Fechar banner
document.getElementById('promoClose')?.addEventListener('click', () => {
  const banner = document.getElementById('promoBanner');
  if (banner) {
    banner.style.display = 'none';
    banner.classList.remove('active');
    sessionStorage.setItem('promoBannerClosed', 'true');
  }
});

// -------- Integração com Instagram (Opcional) --------
// Para usar a API do Instagram, você precisa:
// 1. Criar um app no Facebook Developers (https://developers.facebook.com/)
// 2. Obter um Access Token
// 3. Configurar as variáveis abaixo

const INSTAGRAM_CONFIG = {
  enabled: false, // Ativar quando tiver o token
  accessToken: '', // Seu Instagram Access Token
  userId: '', // ID do usuário/business do Instagram
  apiUrl: 'https://graph.instagram.com'
};

async function tryLoadInstagramPromo() {
  if (!INSTAGRAM_CONFIG.enabled || !INSTAGRAM_CONFIG.accessToken) {
    return; // Usar dados do JSON
  }
  
  try {
    // Buscar posts recentes do Instagram
    const url = `${INSTAGRAM_CONFIG.apiUrl}/${INSTAGRAM_CONFIG.userId}/media?fields=id,caption,media_type,media_url,permalink,timestamp&access_token=${INSTAGRAM_CONFIG.accessToken}&limit=5`;
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.data && data.data.length > 0) {
      // Filtrar posts que mencionam eventos/shows
      const eventPosts = data.data.filter(post => {
        const caption = (post.caption || '').toLowerCase();
        return caption.includes('show') || 
               caption.includes('evento') || 
               caption.includes('tributo') ||
               caption.includes('live');
      });
      
      if (eventPosts.length > 0) {
        // Converter posts do Instagram para formato de eventos
        promoEvents = eventPosts.slice(0, 3).map(post => ({
          title: extractEventTitle(post.caption),
          date: new Date(post.timestamp),
          description: post.caption,
          link: post.permalink,
          image: post.media_url,
          source: 'instagram'
        }));
        
        if (promoEvents.length > 0) {
          showPromoBanner();
          updatePromoBanner(0);
        }
      }
    }
  } catch (e) {
    console.error('Erro ao buscar do Instagram', e);
    // Continuar com dados do JSON
  }
}

function extractEventTitle(caption) {
  if (!caption) return 'Novo Evento';
  
  // Tentar extrair título (primeira linha ou até 50 caracteres)
  const lines = caption.split('\n');
  const firstLine = lines[0] || caption;
  return firstLine.length > 50 ? firstLine.substring(0, 50) + '...' : firstLine;
}

// Inicialização
updateCartUI();
loadFeed();
loadMenu();
loadPromoBanner();

// Expor funções globalmente para uso nos event handlers inline
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.goToPromo = goToPromo;