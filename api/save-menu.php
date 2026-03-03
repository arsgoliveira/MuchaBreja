<?php
/**
 * API para salvar cardápio - Mucha Breja
 * Método: POST
 * Content-Type: application/json
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Tratar preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Verificar método
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Método não permitido']);
    exit;
}

// Verificar autenticação básica (opcional - descomente se quiser)
/*
$auth = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
if ($auth !== 'Bearer SEU_TOKEN_AQUI') {
    http_response_code(401);
    echo json_encode(['error' => 'Não autorizado']);
    exit;
}
*/

// Ler dados do POST
$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!$data || !isset($data['items'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Dados inválidos']);
    exit;
}

// Validar dados
$items = $data['items'];
$validated = [];

foreach ($items as $item) {
    // Validar campos obrigatórios
    if (!isset($item['name']) || !isset($item['category']) || !isset($item['price'])) {
        continue;
    }
    
    // Sanitizar dados
    $validated[] = [
        'category' => htmlspecialchars(trim($item['category']), ENT_QUOTES, 'UTF-8'),
        'name' => htmlspecialchars(trim($item['name']), ENT_QUOTES, 'UTF-8'),
        'price' => floatval($item['price']),
        'size' => isset($item['size']) ? htmlspecialchars(trim($item['size']), ENT_QUOTES, 'UTF-8') : null,
        'description' => isset($item['description']) ? htmlspecialchars(trim($item['description']), ENT_QUOTES, 'UTF-8') : null,
        'image' => isset($item['image']) ? htmlspecialchars(trim($item['image']), ENT_QUOTES, 'UTF-8') : null
    ];
}

// Remover campos null
foreach ($validated as &$item) {
    $item = array_filter($item, function($value) {
        return $value !== null && $value !== '';
    });
}

// Caminho do arquivo JSON
$filePath = __DIR__ . '/../data/menu.json';

// Criar backup antes de salvar
if (file_exists($filePath)) {
    $backupPath = __DIR__ . '/../data/backups/menu-' . date('Y-m-d-His') . '.json';
    $backupDir = dirname($backupPath);
    if (!is_dir($backupDir)) {
        mkdir($backupDir, 0755, true);
    }
    copy($filePath, $backupPath);
}

// Salvar arquivo
$json = json_encode($validated, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

if (file_put_contents($filePath, $json) === false) {
    http_response_code(500);
    echo json_encode(['error' => 'Erro ao salvar arquivo']);
    exit;
}

// Sucesso
http_response_code(200);
echo json_encode([
    'success' => true,
    'message' => 'Cardápio salvo com sucesso',
    'items_count' => count($validated)
]);
