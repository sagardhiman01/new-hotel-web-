<?php
/**
 * Shared JSON Store API for PHP / Hostinger Hosting
 * Mirrors /api/store in server.js for multi-device synchronization.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');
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

function readStore($file) {
    if (!file_exists($file)) return [];
    $raw = @file_get_contents($file);
    $decoded = $raw ? json_decode($raw, true) : [];
    return is_array($decoded) ? $decoded : [];
}

function writeStore($file, $data) {
    $fp = @fopen($file, 'c+');
    if (!$fp) return false;
    if (flock($fp, LOCK_EX)) {
        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
        fflush($fp);
        flock($fp, LOCK_UN);
    }
    fclose($fp);
    return true;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode(['ok' => true, 'data' => (object) readStore($storeFile)]);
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

    $store = readStore($storeFile);
    $action = $payload['action'] ?? null;

    if ($action === 'reset') {
        writeStore($storeFile, []);
        echo json_encode(['ok' => true, 'data' => (object) []]);
        exit;
    }

    if ($action === 'append' && isset($payload['key'], $payload['item']) && in_array($payload['key'], $allowedKeys, true)) {
        $key = $payload['key'];
        $list = isset($store[$key]) && is_array($store[$key]) ? $store[$key] : [];
        array_unshift($list, $payload['item']);
        $store[$key] = $list;
        writeStore($storeFile, $store);
        echo json_encode(['ok' => true, 'data' => (object) $store]);
        exit;
    }

    if ($action === 'seed' && isset($payload['data']) && is_array($payload['data'])) {
        $changed = false;
        foreach ($payload['data'] as $k => $v) {
            if (in_array($k, $allowedKeys, true) && !array_key_exists($k, $store)) {
                $store[$k] = $v;
                $changed = true;
            }
        }
        if ($changed) writeStore($storeFile, $store);
        echo json_encode(['ok' => true, 'data' => (object) $store]);
        exit;
    }

    if (isset($payload['key']) && array_key_exists('value', $payload) && in_array($payload['key'], $allowedKeys, true)) {
        $store[$payload['key']] = $payload['value'];
        writeStore($storeFile, $store);
        echo json_encode(['ok' => true, 'data' => (object) $store]);
        exit;
    }

    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Invalid store payload']);
    exit;
}

http_response_code(405);
echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
