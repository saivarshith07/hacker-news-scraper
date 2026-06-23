// Scheduled job: scrape Hacker News on an interval and broadcast new stories.

import cron from 'node-cron';
import { scrapeHackerNews } from '../services/scraper.service';
import { broadcastNewStories } from '../services/websocket.service';
import { SCRAPE_CRON_SCHEDULE } from '../constants';

/** Start the recurring scrape job (runs every minute by default). */
function startScrapeJob(): void {
  cron.schedule(SCRAPE_CRON_SCHEDULE, async () => {
    console.log('I am running...');
    const newStories = await scrapeHackerNews();
    if (newStories.length > 0) {
      broadcastNewStories(newStories);
    }
  });
}

export { startScrapeJob };
