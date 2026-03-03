/**
 * Integração Instagram - Mucha Breja
 * Busca e atualiza automaticamente as últimas postagens
 */

// Configuração
const INSTAGRAM_CONFIG = {
  enabled: true,
  useProxy: true,
  proxyUrl: '/api/instagram-proxy.php',
  accessToken: '',
  userId: '',
  apiUrl: 'https://graph.instagram.com',
  updateInterval: 300000, // 5 minutos
  cacheKey: 'instagram_posts_cache'
};

let instagramPosts = [];
let feedUpdateInterval = null;

// Carregar posts do Instagram
async function loadInstagramPosts() {
  if (!INSTAGRAM_CONFIG.enabled) return;
  
  try {
    let posts = [];
    
    if (INSTAGRAM_CONFIG.useProxy) {
      const response = await fetch(INSTAGRAM_CONFIG.proxyUrl);
      if (response.ok) {
        posts = await response.json();
      } else {
        throw new Error('Erro ao buscar do proxy');
      }
    } else {
      const url = `${INSTAGRAM_CONFIG.apiUrl}/${INSTAGRAM_CONFIG.userId}/media?fields=id,caption,media_type,media_url,permalink,timestamp&access_token=${INSTAGRAM_CONFIG.accessToken}&limit=12`;
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        posts = data.data || [];
      }
    }
    
    // Processar e ordenar posts (mais recentes primeiro)
    instagramPosts = posts
      .filter(post => post.media_type === 'IMAGE' || post.media_type === 'CAROUSEL_ALBUM')
      .map(post => ({
        ...post,
        isInstagram: true,
        source: 'instagram'
      }))
      .sort((a, b) => {
        const dateA = new Date(a.timestamp);
        const dateB = new Date(b.timestamp);
        return dateB - dateA; // Mais recentes primeiro
      });
    
    // Salvar no cache local
    try {
      localStorage.setItem(INSTAGRAM_CONFIG.cacheKey, JSON.stringify({
        posts: instagramPosts,
        timestamp: Date.now()
      }));
    } catch (e) {
      console.warn('Não foi possível salvar cache local', e);
    }
    
    return instagramPosts;
  } catch (e) {
    console.error('Erro ao carregar posts do Instagram', e);
    
    // Tentar usar cache local
    try {
      const cached = localStorage.getItem(INSTAGRAM_CONFIG.cacheKey);
      if (cached) {
        const cacheData = JSON.parse(cached);
        if (Date.now() - cacheData.timestamp < 3600000) { // 1 hora
          instagramPosts = cacheData.posts || [];
          return instagramPosts;
        }
      }
    } catch (e) {
      console.warn('Erro ao ler cache local', e);
    }
    
    return [];
  }
}

// Extrair título da legenda
function extractEventTitle(caption) {
  if (!caption) return 'Novo Post';
  const lines = caption.split('\n');
  const firstLine = lines[0] || caption;
  return firstLine.length > 50 ? firstLine.substring(0, 50) + '...' : firstLine;
}

// Iniciar atualização automática
function startAutoUpdate() {
  if (feedUpdateInterval) {
    clearInterval(feedUpdateInterval);
  }
  
  feedUpdateInterval = setInterval(async () => {
    console.log('🔄 Atualizando posts do Instagram...');
    await loadInstagramPosts();
    
    // Recarregar feed e galeria
    if (typeof loadFeed === 'function') loadFeed();
    if (typeof loadGallery === 'function') loadGallery();
  }, INSTAGRAM_CONFIG.updateInterval);
}

// Parar atualização automática
function stopAutoUpdate() {
  if (feedUpdateInterval) {
    clearInterval(feedUpdateInterval);
    feedUpdateInterval = null;
  }
}
