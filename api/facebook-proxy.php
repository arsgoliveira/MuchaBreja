<?php
/**
 * Proxy para Facebook Graph API - Mucha Breja
 * Busca fotos e posts de eventos da página do Facebook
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
$ACCESS_TOKEN = getenv('FACEBOOK_ACCESS_TOKEN') ?: 'SEU_TOKEN_AQUI';
$PAGE_ID = getenv('FACEBOOK_PAGE_ID') ?: 'SEU_PAGE_ID_AQUI';
$CACHE_FILE = __DIR__ . '/../data/cache/facebook-posts.json';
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

// Buscar posts do Facebook
// Buscar posts com fotos da página
$url = "https://graph.facebook.com/v18.0/{$PAGE_ID}/posts?fields=id,message,created_time,permalink_url,attachments{media{image{src},subattachments{media{image{src}}}}}&access_token={$ACCESS_TOKEN}&limit=25";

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
    echo json_encode(['error' => 'Erro ao buscar posts do Facebook', 'details' => $response]);
    exit;
}

$data = json_decode($response, true);

if (isset($data['data'])) {
    // Processar posts e extrair imagens
    $photos = [];
    
    foreach ($data['data'] as $post) {
        // Verificar se tem anexos com imagens
        if (isset($post['attachments']['data'][0])) {
            $attachment = $post['attachments']['data'][0];
            
            // Imagem única
            if (isset($attachment['media']['image']['src'])) {
                $photos[] = [
                    'id' => $post['id'],
                    'image_url' => $attachment['media']['image']['src'],
                    'permalink' => $post['permalink_url'] ?? '',
                    'message' => $post['message'] ?? '',
                    'created_time' => $post['created_time'] ?? '',
                    'timestamp' => strtotime($post['created_time'] ?? 'now')
                ];
            }
            
            // Múltiplas imagens (subattachments)
            if (isset($attachment['subattachments']['data'])) {
                foreach ($attachment['subattachments']['data'] as $subattachment) {
                    if (isset($subattachment['media']['image']['src'])) {
                        $photos[] = [
                            'id' => $post['id'] . '_' . uniqid(),
                            'image_url' => $subattachment['media']['image']['src'],
                            'permalink' => $post['permalink_url'] ?? '',
                            'message' => $post['message'] ?? '',
                            'created_time' => $post['created_time'] ?? '',
                            'timestamp' => strtotime($post['created_time'] ?? 'now')
                        ];
                    }
                }
            }
        }
    }
    
    // Ordenar por data (mais recentes primeiro)
    usort($photos, function($a, $b) {
        return $b['timestamp'] - $a['timestamp'];
    });
    
    // Limitar a 20 fotos mais recentes
    $photos = array_slice($photos, 0, 20);
    
    // Salvar no cache
    file_put_contents($CACHE_FILE, json_encode([
        'timestamp' => time(),
        'data' => $photos
    ]));
    
    echo json_encode($photos);
} else {
    // Tentar buscar fotos diretamente da página
    $photosUrl = "https://graph.facebook.com/v18.0/{$PAGE_ID}/photos?fields=id,images,created_time,link&access_token={$ACCESS_TOKEN}&limit=20";
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $photosUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    
    $photosResponse = curl_exec($ch);
    $photosHttpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($photosHttpCode === 200) {
        $photosData = json_decode($photosResponse, true);
        
        if (isset($photosData['data'])) {
            $photos = array_map(function($photo) {
                // Pegar a imagem de maior resolução
                $largestImage = $photo['images'][0] ?? null;
                
                return [
                    'id' => $photo['id'],
                    'image_url' => $largestImage['source'] ?? '',
                    'permalink' => $photo['link'] ?? '',
                    'message' => '',
                    'created_time' => $photo['created_time'] ?? '',
                    'timestamp' => strtotime($photo['created_time'] ?? 'now')
                ];
            }, $photosData['data']);
            
            // Ordenar por data
            usort($photos, function($a, $b) {
                return $b['timestamp'] - $a['timestamp'];
            });
            
            // Salvar no cache
            file_put_contents($CACHE_FILE, json_encode([
                'timestamp' => time(),
                'data' => $photos
            ]));
            
            echo json_encode($photos);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Nenhuma foto encontrada']);
        }
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Erro ao buscar fotos do Facebook']);
    }
}
