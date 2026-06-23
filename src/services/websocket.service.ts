// Real-time layer: tracks connected clients, sends each newcomer the recent
// stories, and broadcasts freshly scraped stories to everyone.

import { WebSocketServer, WebSocket } from 'ws';
import type { Server } from 'http';
import { getRecentStories } from './story.service';
import { WS_MESSAGE_TYPE } from '../constants';
import type { StoryView, WsMessage } from '../types';

const clients = new Set<WebSocket>();

/** Attach a WebSocket server to the existing HTTP server. */
function setupWebSocket(server: Server): void {
  const wss = new WebSocketServer({ server });

  wss.on('connection', async (ws: WebSocket) => {
    console.log('Client connected');
    clients.add(ws);

    // Send the new client the recent stories as initial data.
    const recentStories = await getRecentStories();
    const message: WsMessage = { type: WS_MESSAGE_TYPE.recent, stories: recentStories };
    ws.send(JSON.stringify(message));

    // Stop tracking the client once it disconnects.
    ws.on('close', () => {
      clients.delete(ws);
    });
  });
}

/** Push newly scraped stories to every currently-open client. */
function broadcastNewStories(stories: StoryView[]): void {
  const message: WsMessage = { type: WS_MESSAGE_TYPE.new, stories };
  const payload = JSON.stringify(message);
  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  }
}

export { setupWebSocket, broadcastNewStories };
