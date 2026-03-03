// Backup - função renderMenu atualizada com suporte a imagens
function renderMenu(category) {
  const grid = document.getElementById('menuGrid');
  if (!grid) return;
  
  const filtered = category === 'tudo' 
    ? MENU_CACHE 
    : MENU_CACHE.filter(i => i.category === category);
  
  grid.innerHTML = filtered.map((item, index) => {
    const iconClass = iconFor(item.category);
    const hasImage = item.image && item.image.trim() !== '';
    
    return `
    <article class="menu-card">
      <div class="menu-card-image">
        ${hasImage ? `<img src="${item.image}" alt="${item.name}" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">` : ''}
        <i class="fa-solid ${iconClass}" style="${hasImage ? 'display:none;' : ''}"></i>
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
    `;
  }).join('');
  
  // Adicionar event listeners aos botões
  grid.querySelectorAll('.btn-add-cart').forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      addToCart(filtered[idx]);
    });
  });
}
