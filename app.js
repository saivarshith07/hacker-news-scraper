// app.js
// Application entry point: sets up the HTTP server, WebSocket streaming, the
// REST API, and starts the scheduled scraper (by requiring ./cronJob).

const express = require('express');
const http = require('http');
const path = require('path');
const { setupWebSocket } = require('./websocket');
const { fetchStoriesFromDB } = require('./storyService');
require('./cronJob'); // starts the every-minute scrape on import

const app = express();
const server = http.createServer(app);

// Attach the WebSocket server to the same HTTP server.
setupWebSocket(server);

// Serve the simple front-end page.
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// REST API: return all stories stored in the database.
app.get('/api/stories', async (req, res) => {
    const stories = await fetchStoriesFromDB();
    res.json(stories);
});

server.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});
