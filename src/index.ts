// Application entry point: start the HTTP/WebSocket server and the scrape job.

import { createServer } from './server';
import { startScrapeJob } from './jobs/scrape.job';
import { config } from './config';

const server = createServer();

server.listen(config.server.port, () => {
  console.log(`Server running on http://localhost:${config.server.port}`);
  // Start the recurring scrape only once the server is listening.
  startScrapeJob();
});
