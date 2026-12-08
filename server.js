const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { exec } = require('child_process');

const PORT = process.env.PORT || 3000;
const BASE_DIR = __dirname;
const DATA_DIR = path.join(BASE_DIR, 'data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');
const ALLOWED_STORE_KEYS = new Set([
    'settings', 'rooms', 'dining', 'events', 'amenities', 'gallery', 'bookings', 'messages'
]);

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.otf': 'font/otf',
    '.mp4': 'video/mp4',
    '.pdf': 'application/pdf'
};

function serveFile(req, res, filePath) {
    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(`<h1>404 Not Found</h1><p>The requested file could not be found.</p><p><a href="/">Back to Home</a></p>`);
            return;
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';

        res.writeHead(200, {
            'Content-Type': contentType,
            'Cache-Control': 'no-cache',
            'Access-Control-Allow-Origin': '*'
        });

        const stream = fs.createReadStream(filePath);
        stream.pipe(res);
    });
}

function readStoreData() {
    try {
        if (!fs.existsSync(STORE_FILE)) return {};
        const raw = fs.readFileSync(STORE_FILE, 'utf8');
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (e) {
        return {};
    }
}

function writeStoreData(data) {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpFile = STORE_FILE + '.tmp';
    fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmpFile, STORE_FILE);
}

function sendJson(res, statusCode, payload) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end(JSON.stringify(payload));
}

function handleStoreApi(req, res) {
    if (req.method === 'OPTIONS') {
        sendJson(res, 200, { ok: true });
        return;
    }

    if (req.method === 'GET') {
        sendJson(res, 200, { ok: true, data: readStoreData() });
        return;
    }

    if (req.method === 'POST') {
        const MAX_BYTES = 10 * 1024 * 1024;
        let body = '';
        let aborted = false;

        req.on('data', (chunk) => {
            body += chunk;
            if (body.length > MAX_BYTES) {
                aborted = true;
                sendJson(res, 413, { ok: false, error: 'Payload too large' });
                req.destroy();
            }
        });

        req.on('end', () => {
            if (aborted) return;
            try {
                const payload = body ? JSON.parse(body) : {};
                const store = readStoreData();

                if (payload.action === 'reset') {
                    writeStoreData({});
                    sendJson(res, 200, { ok: true, data: {} });
                    return;
                }

                if (payload.action === 'replace_all' && payload.data && typeof payload.data === 'object') {
                    const next = {};
                    for (const k of Object.keys(payload.data)) {
                        if (ALLOWED_STORE_KEYS.has(k)) {
                            next[k] = payload.data[k];
                        }
                    }
                    writeStoreData(next);
                    sendJson(res, 200, { ok: true, data: next });
                    return;
                }

                if (payload.action === 'append' && ALLOWED_STORE_KEYS.has(payload.key) && payload.item) {
                    const list = Array.isArray(store[payload.key]) ? store[payload.key] : [];
                    list.unshift(payload.item);
                    store[payload.key] = list;
                    writeStoreData(store);
                    sendJson(res, 200, { ok: true, data: store });
                    return;
                }

                if (payload.action === 'seed' && payload.data && typeof payload.data === 'object') {
                    let changed = false;
                    for (const k of Object.keys(payload.data)) {
                        if (ALLOWED_STORE_KEYS.has(k) && store[k] === undefined) {
                            store[k] = payload.data[k];
                            changed = true;
                        }
                    }
                    if (changed) writeStoreData(store);
                    sendJson(res, 200, { ok: true, data: store });
                    return;
                }

                if (ALLOWED_STORE_KEYS.has(payload.key) && payload.value !== undefined) {
                    store[payload.key] = payload.value;
                    writeStoreData(store);
                    sendJson(res, 200, { ok: true, data: store });
                    return;
                }

                sendJson(res, 400, { ok: false, error: 'Invalid store payload' });
            } catch (err) {
                sendJson(res, 400, { ok: false, error: 'Invalid JSON body' });
            }
        });
        return;
    }

    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
}

const server = http.createServer((req, res) => {
    let reqUrl = req.url.split('?')[0];
    reqUrl = decodeURI(reqUrl);

    if (reqUrl === '/api/store' || reqUrl === '/api/store.php') {
        handleStoreApi(req, res);
        return;
    }

    // Normalize path to prevent directory traversal
    let safePath = path.normalize(path.join(BASE_DIR, reqUrl));
    if (!safePath.startsWith(BASE_DIR)) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        res.end('Forbidden');
        return;
    }

    fs.stat(safePath, (err, stats) => {
        if (!err && stats.isDirectory()) {
            safePath = path.join(safePath, 'index.html');
        } else if (err && !path.extname(safePath)) {
            // Check if .html exists for clean URLs
            if (fs.existsSync(safePath + '.html')) {
                safePath = safePath + '.html';
            }
        }
        serveFile(req, res, safePath);
    });
});

let currentPort = Number(PORT);

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.log(`Port ${currentPort} is in use, trying ${currentPort + 1}...`);
        startServer(currentPort + 1);
    } else {
        console.error('Server error:', err);
    }
});

function getLanUrls(port) {
    const urls = [];
    const nets = os.networkInterfaces();
    for (const iface of Object.values(nets)) {
        for (const info of iface || []) {
            if (info.family === 'IPv4' && !info.internal) {
                urls.push(`http://${info.address}:${port}`);
            }
        }
    }
    return urls;
}

server.once('listening', () => {
    const url = `http://localhost:${currentPort}`;
    const lanUrls = getLanUrls(currentPort);
    console.log(`\n======================================================`);
    console.log(`  Hotel Varn Inn Web Server is live!`);
    console.log(`  Main Website: ${url}`);
    console.log(`  Admin Panel:  ${url}/admin/index.html`);
    if (lanUrls.length > 0) {
        console.log(`  Other Devices (Same Wi-Fi): ${lanUrls[0]}`);
    }
    console.log(`======================================================\n`);

    if (process.env.NO_OPEN_BROWSER !== '1') {
        const openCmd = process.platform === 'win32' ? `start ${url}` :
                        process.platform === 'darwin' ? `open ${url}` : `xdg-open ${url}`;
        exec(openCmd, (err) => {
            if (err) {
                console.log(`Note: Open ${url} manually in your browser.`);
            }
        });
    }
});

function startServer(port) {
    currentPort = Number(port);
    server.listen(currentPort);
}

startServer(currentPort);
