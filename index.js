// index.js
// Standalone one-shot runner: scrapes Hacker News once, prints how many stories
// it got, and exits. Handy for testing the scraper without starting the full
// server (app.js).

const scrapeHackerNews = require('./scraper');

async function main() {
  const stories = await scrapeHackerNews();
  console.log(`Scraped ${stories.length} stories.`);
  process.exit(0); // close out the DB pool and exit cleanly for this one-shot run
}

main();
