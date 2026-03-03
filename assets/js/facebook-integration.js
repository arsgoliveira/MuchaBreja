/**
 * Integração Facebook - Mucha Breja
 * Busca fotos dos eventos postadas no Facebook
 */

// Configuração
const FACEBOOK_CONFIG = {
  enabled: true,
  useProxy: true,
  proxyUrl: '/api/facebook-proxy.php',
  accessToken: '',
  pageId: '',
  apiUrl: 'https://graph.facebook.com/v18.0',
  updateInterval: 300000, // 5 minutos
  cacheKey: 'facebook_photos_cache'
};

let facebookPhotos = [];
let galleryUpdateInterval = null;

// Carregar fotos do Facebook
async function loadFacebookPhotos() {
  if (!FACEBOOK_CONFIG.enabled) return [];
  
  try {
    let photos = [];
    
    if (FACEBOOK_CONFIG.useProxy) {
      const response = await fetch(FACEBOOK_CONFIG.proxyUrl);
      if (response.ok) {
        photos = await response.json();
      } else {
        throw new Error('Erro ao buscar do proxy');
      }
    } else {
      // API direta (não recomendado - expõe token)
      const url = `${FACEBOOK_CONFIG.apiUrl}/${FACEBOOK_CONFIG.pageId}/photos?fields=id,images,created_time,link&access_token=${FACEBOOK_CONFIG.accessToken}&limit=20`;
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        photos = (data.data || []).map(photo => ({
          id: photo.id,
          image_url: photo.images[0]?.source || '',
          permalink: photo.link || '',
          created_time: photo.created_time || '',
          timestamp: new Date(photo.created_time).getTime()
        }));
      }
    }
    
    // Processar e ordenar fotos (mais recentes primeiro)
    facebookPhotos = photos
      .filter(photo => photo.image_url)
      .map(photo => ({
        ...photo,
        isFacebook: true,
        source: 'facebook'
      }))
      .sort((a, b) => {
        const dateA = a.timestamp || new Date(a.created_time).getTime();
        const dateB = b.timestamp || new Date(b.created_time).getTime();
        return dateB - dateA; // Mais recentes primeiro
      });
    
    // Salvar no cache local
    try {
      localStorage.setItem(FACEBOOK_CONFIG.cacheKey, JSON.stringify({
        photos: facebookPhotos,
        timestamp: Date.now()
      }));
    } catch (e) {
      console.warn('Não foi possível salvar cache local', e);
    }
    
    return facebookPhotos;
  } catch (e) {
    console.error('Erro ao carregar fotos do Facebook', e);
    
    // Tentar usar cache local
    try {
      const cached = localStorage.getItem(FACEBOOK_CONFIG.cacheKey);
      if (cached) {
        const cacheData = JSON.parse(cached);
        if (Date.now() - cacheData.timestamp < 3600000) { // 1 hora
          facebookPhotos = cacheData.photos || [];
          return facebookPhotos;
        }
      }
    } catch (e) {
      console.warn('Erro ao ler cache local', e);
    }
    
    return [];
  }
}

// Iniciar atualização automática da galeria
function startGalleryAutoUpdate() {
  if (galleryUpdateInterval) {
    clearInterval(galleryUpdateInterval);
  }
  
  galleryUpdateInterval = setInterval(async () => {
    console.log('🔄 Atualizando fotos do Facebook...');
    await loadFacebookPhotos();
    
    // Recarregar galeria
    if (typeof loadGallery === 'function') {
      loadGallery();
    }
  }, FACEBOOK_CONFIG.updateInterval);
}

// Parar atualização automática
function stopGalleryAutoUpdate() {
  if (galleryUpdateInterval) {
    clearInterval(galleryUpdateInterval);
    galleryUpdateInterval = null;
  }
}
