<?php
/**
 * API para salvar eventos - Mucha Breja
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

// Ler dados do POST
$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!$data || !isset($data['events'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Dados inválidos']);
    exit;
}

// Validar dados
$events = $data['events'];
$validated = [];

foreach ($events as $event) {
    // Validar campos obrigatórios
    if (!isset($event['date']) || !isset($event['title'])) {
        continue;
    }
    
    // Validar data
    $date = DateTime::createFromFormat('Y-m-d', $event['date']);
    if (!$date) {
        continue;
    }
    
    // Sanitizar dados
    $validated[] = [
        'date' => $event['date'],
        'title' => htmlspecialchars(trim($event['title']), ENT_QUOTES, 'UTF-8'),
        'time' => isset($event['time']) ? htmlspecialchars(trim($event['time']), ENT_QUOTES, 'UTF-8') : null,
        'type' => isset($event['type']) ? htmlspecialchars(trim($event['type']), ENT_QUOTES, 'UTF-8') : null,
        'price' => isset($event['price']) ? htmlspecialchars(trim($event['price']), ENT_QUOTES, 'UTF-8') : null,
        'description' => isset($event['description']) ? htmlspecialchars(trim($event['description']), ENT_QUOTES, 'UTF-8') : null,
        'image' => isset($event['image']) ? htmlspecialchars(trim($event['image']), ENT_QUOTES, 'UTF-8') : null,
        'link' => isset($event['link']) ? filter_var(trim($event['link']), FILTER_SANITIZE_URL) : null
    ];
}

// Remover campos null
foreach ($validated as &$event) {
    $event = array_filter($event, function($value) {
        return $value !== null && $value !== '';
    });
}

// Caminho do arquivo JSON
$filePath = __DIR__ . '/../data/events.json';

// Criar backup antes de salvar
if (file_exists($filePath)) {
    $backupPath = __DIR__ . '/../data/backups/events-' . date('Y-m-d-His') . '.json';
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
    'message' => 'Eventos salvos com sucesso',
    'events_count' => count($validated)
]);
