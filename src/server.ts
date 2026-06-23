// HTTP server: serves the front-end page, exposes the REST API, and wires the
// WebSocket server onto the same HTTP server.

import express, { type Request, type Response } from 'express';
import http from 'http';
import path from 'path';
import { setupWebSocket } from './services/websocket.service';
import { getAllStories } from './services/story.service';

/** Build the Express app + HTTP server with the WebSocket server attached. */
function createServer(): http.Server {
  const app = express();
  const server = http.createServer(app);

  // Attach the WebSocket server to the same HTTP server.
  setupWebSocket(server);

  // Serve the simple front-end page (public/ sits next to dist/ and src/).
  app.get('/', (_req: Request, res: Response) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
  });

  // REST API: return all stories stored in the database.
  app.get('/api/stories', async (_req: Request, res: Response) => {
    const stories = await getAllStories();
    res.json(stories);
  });

  return server;
}

export { createServer };
