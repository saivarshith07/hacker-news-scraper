// cronJob.js
// Schedules the scraper to run once a minute and broadcasts any new stories to
// connected WebSocket clients. Simply requiring this file starts the schedule.

const cron = require('node-cron');
const scrapeHackerNews = require('./scraper');
const { broadcastNewStories } = require('./websocket');

// Run every minute: scrape Hacker News, then push the latest stories to clients.
cron.schedule('*/1 * * * *', async () => {
    console.log("I am running...");
    const newStories = await scrapeHackerNews();
    if (newStories.length > 0) {
        broadcastNewStories(newStories);
    }
});
