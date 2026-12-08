<?php
/**
 * Shared JSON Store API for PHP / Hostinger Hosting
 * Mirrors /api/store in server.js with atomic locked read-modify-write.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    echo json_encode(['ok' => true]);
    exit;
}

$dataDir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'data';
$storeFile = $dataDir . DIRECTORY_SEPARATOR . 'store.json';
$allowedKeys = ['settings', 'rooms', 'dining', 'events', 'amenities', 'gallery', 'bookings', 'messages'];

if (!is_dir($dataDir)) {
    @mkdir($dataDir, 0755, true);
}

function readStoreShared($file) {
    if (!file_exists($file)) return [];
    $fp = @fopen($file, 'r');
    if (!$fp) return [];
    $raw = '';
    if (flock($fp, LOCK_SH)) {
        $raw = stream_get_contents($fp);
        flock($fp, LOCK_UN);
    }
    fclose($fp);
    $decoded = $raw ? json_decode($raw, true) : [];
    return is_array($decoded) ? $decoded : [];
}

function mutateStoreLocked($file, callable $mutator) {
    $fp = @fopen($file, 'c+');
    if (!$fp) return null;
    $result = null;
    if (flock($fp, LOCK_EX)) {
        rewind($fp);
        $raw = stream_get_contents($fp);
        $store = $raw ? json_decode($raw, true) : [];
        if (!is_array($store)) $store = [];

        $store = $mutator($store);

        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, json_encode($store, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
        fflush($fp);
        flock($fp, LOCK_UN);
        $result = $store;
    }
    fclose($fp);
    return $result;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode(['ok' => true, 'data' => (object) readStoreShared($storeFile)]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $rawBody = file_get_contents('php://input');
    $payload = $rawBody ? json_decode($rawBody, true) : null;
    if (!is_array($payload)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Invalid JSON body']);
        exit;
    }

    $action = $payload['action'] ?? null;

    if ($action === 'reset') {
        $updated = mutateStoreLocked($storeFile, function () {
            return [];
        });
        echo json_encode(['ok' => $updated !== null, 'data' => (object) ($updated ?? [])]);
        exit;
    }

    if ($action === 'replace_all' && isset($payload['data']) && is_array($payload['data'])) {
        $updated = mutateStoreLocked($storeFile, function () use ($payload, $allowedKeys) {
            $next = [];
            foreach ($payload['data'] as $k => $v) {
                if (in_array($k, $allowedKeys, true)) {
                    $next[$k] = $v;
                }
            }
            return $next;
        });
        echo json_encode(['ok' => $updated !== null, 'data' => (object) ($updated ?? [])]);
        exit;
    }

    if ($action === 'append' && isset($payload['key'], $payload['item']) && in_array($payload['key'], $allowedKeys, true)) {
        $key = $payload['key'];
        $item = $payload['item'];
        $updated = mutateStoreLocked($storeFile, function ($store) use ($key, $item) {
            $list = isset($store[$key]) && is_array($store[$key]) ? $store[$key] : [];
            array_unshift($list, $item);
            $store[$key] = $list;
            return $store;
        });
        echo json_encode(['ok' => $updated !== null, 'data' => (object) ($updated ?? [])]);
        exit;
    }

    if ($action === 'seed' && isset($payload['data']) && is_array($payload['data'])) {
        $updated = mutateStoreLocked($storeFile, function ($store) use ($payload, $allowedKeys) {
            foreach ($payload['data'] as $k => $v) {
                if (in_array($k, $allowedKeys, true) && !array_key_exists($k, $store)) {
                    $store[$k] = $v;
                }
            }
            return $store;
        });
        echo json_encode(['ok' => $updated !== null, 'data' => (object) ($updated ?? [])]);
        exit;
    }

    if (isset($payload['key']) && array_key_exists('value', $payload) && in_array($payload['key'], $allowedKeys, true)) {
        $key = $payload['key'];
        $value = $payload['value'];
        $updated = mutateStoreLocked($storeFile, function ($store) use ($key, $value) {
            $store[$key] = $value;
            return $store;
        });
        echo json_encode(['ok' => $updated !== null, 'data' => (object) ($updated ?? [])]);
        exit;
    }

    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Invalid store payload']);
    exit;
}

http_response_code(405);
echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
