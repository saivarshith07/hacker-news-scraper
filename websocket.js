// websocket.js
// Real-time layer: tracks connected WebSocket clients, sends each newcomer the
// recent stories, and broadcasts freshly scraped stories to everyone.

const WebSocket = require('ws');
const db = require('./db');

let wss;
const clients = new Set();

// Attach a WebSocket server to the existing HTTP server.
function setupWebSocket(server) {
    wss = new WebSocket.Server({ server });

    wss.on('connection', async (ws) => {
        console.log('Client connected');
        clients.add(ws);

        // Send the new client the stories from the last 5 minutes as initial data.
        const recentStories = await getRecentStories();
        ws.send(JSON.stringify({ type: 'recent', stories: recentStories }));

        // Stop tracking the client once it disconnects.
        ws.on('close', () => {
            clients.delete(ws);
        });
    });
}

// Push newly scraped stories to every currently-open client.
async function broadcastNewStories(stories) {
    const message = JSON.stringify({ type: 'new', stories });
    clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    });
}

// Stories added within the last 5 minutes.
async function getRecentStories() {
    const query = `SELECT * FROM stories WHERE time >= NOW() - INTERVAL 5 MINUTE`;
    const [rows] = await db.query(query);
    return rows;
}

module.exports = { setupWebSocket, broadcastNewStories };
