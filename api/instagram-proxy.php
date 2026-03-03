<?php
/**
 * Proxy para Instagram API - Mucha Breja
 * Evita problemas de CORS e protege o token
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Configuração
$ACCESS_TOKEN = getenv('INSTAGRAM_ACCESS_TOKEN') ?: 'SEU_TOKEN_AQUI';
$USER_ID = getenv('INSTAGRAM_USER_ID') ?: 'SEU_USER_ID_AQUI';
$CACHE_FILE = __DIR__ . '/../data/cache/instagram-posts.json';
$CACHE_DURATION = 300; // 5 minutos em segundos

// Criar diretório de cache
$cacheDir = dirname($CACHE_FILE);
if (!is_dir($cacheDir)) {
    mkdir($cacheDir, 0755, true);
}

// Verificar cache
if (file_exists($CACHE_FILE)) {
    $cacheData = json_decode(file_get_contents($CACHE_FILE), true);
    $cacheTime = $cacheData['timestamp'] ?? 0;
    
    if (time() - $cacheTime < $CACHE_DURATION) {
        echo json_encode($cacheData['data']);
        exit;
    }
}

// Buscar do Instagram
$url = "https://graph.instagram.com/{$USER_ID}/media?fields=id,caption,media_type,media_url,permalink,timestamp,thumbnail_url&access_token={$ACCESS_TOKEN}&limit=12";

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 10);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode !== 200) {
    // Se falhar, retornar cache antigo se existir
    if (file_exists($CACHE_FILE)) {
        $cacheData = json_decode(file_get_contents($CACHE_FILE), true);
        if (isset($cacheData['data'])) {
            echo json_encode($cacheData['data']);
            exit;
        }
    }
    
    http_response_code(500);
    echo json_encode(['error' => 'Erro ao buscar posts do Instagram']);
    exit;
}

$data = json_decode($response, true);

if (isset($data['data'])) {
    // Processar e ordenar por data (mais recentes primeiro)
    $posts = array_map(function($post) {
        return [
            'id' => $post['id'],
            'caption' => $post['caption'] ?? '',
            'media_url' => $post['media_url'] ?? ($post['thumbnail_url'] ?? ''),
            'permalink' => $post['permalink'] ?? '',
            'timestamp' => $post['timestamp'] ?? '',
            'media_type' => $post['media_type'] ?? 'IMAGE'
        ];
    }, $data['data']);
    
    // Ordenar por timestamp (mais recente primeiro)
    usort($posts, function($a, $b) {
        return strtotime($b['timestamp']) - strtotime($a['timestamp']);
    });
    
    // Salvar no cache
    file_put_contents($CACHE_FILE, json_encode([
        'timestamp' => time(),
        'data' => $posts
    ]));
    
    echo json_encode($posts);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Resposta inválida do Instagram']);
}
