// App-wide constants. Keeping these in one place makes the scraping target,
// schedule, and limits easy to find and tweak.

/** The Hacker News "newest" page we scrape. */
const HN_NEWEST_URL = 'https://news.ycombinator.com/newest';

/** CSS selectors used inside the scraped page. */
const SELECTORS = {
  titleLink: '.titleline > a',
  subline: '.subline',
  score: '.score',
  user: '.hnuser',
  age: '.age',
} as const;

/** Cron expression: run every minute. */
const SCRAPE_CRON_SCHEDULE = '*/1 * * * *';

/** How many recent stories to return to clients. */
const LATEST_STORIES_LIMIT = 30;

/** Window (in minutes) used for the "recent stories" sent on WS connect. */
const RECENT_WINDOW_MINUTES = 5;

/** WebSocket message types. */
const WS_MESSAGE_TYPE = {
  recent: 'recent',
  new: 'new',
} as const;

export {
  HN_NEWEST_URL,
  SELECTORS,
  SCRAPE_CRON_SCHEDULE,
  LATEST_STORIES_LIMIT,
  RECENT_WINDOW_MINUTES,
  WS_MESSAGE_TYPE,
};
