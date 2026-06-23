// scraper.js
// Core scraping logic: opens Hacker News "newest" in a headless browser,
// extracts the latest stories, saves them to MySQL, and returns the most
// recent 30 (with UTC-formatted timestamps) for broadcasting to clients.

const db = require('./db');
const puppeteer = require('puppeteer');

async function scrapeHackerNews() {
    // Launch a headless Chrome instance.
    const browser = await puppeteer.launch({ headless: true });

    try {
        const page = await browser.newPage();
        await page.goto("https://news.ycombinator.com/newest");

        // 1) Grab each story's title + link from the ".titleline > a" elements.
        const stories = await page.evaluate(() => {
            const storyElements = document.querySelectorAll('.titleline > a');
            return Array.from(storyElements).map(story => ({
                title: story.innerText,
                url: story.href
            }));
        });

        // 2) Grab the matching metadata (points, author, time) from ".subline".
        const stories1 = await page.evaluate(() => {
            const storyElements1 = document.querySelectorAll('.subline');
            return Array.from(storyElements1).map(span => ({
                points: span.querySelector('.score').innerText,
                author: span.querySelector('.hnuser').innerText,
                time: span.querySelector('.age').getAttribute('title') || null
            }));
        });

        // 3) Merge the two lists by position (row N's title pairs with row N's metadata).
        const merged = stories.map((obj, index) => {
            return { ...obj, ...stories1[index] };
        });

        // 4) Persist the freshly scraped stories.
        await saveStoriesToDB(merged);

        // 5) Read back the latest 30 and sort newest-first.
        const recentStories = await getLatestThirtyRecentStories();
        recentStories.sort((a, b) => {
            const timeA = new Date(a.time);
            const timeB = new Date(b.time);
            return timeB - timeA;
        });

        // 6) Normalise each timestamp to a readable UTC string for clients.
        for (const story of recentStories) {
            const utcTime = new Date(story.time + ' UTC');
            const utcFormatted = utcTime.toUTCString();
            story.time = utcFormatted;
        }

        return recentStories;
    } finally {
        // Always close the browser, even if something above throws — otherwise
        // every cron run (once a minute) would leak a Chrome process.
        await browser.close();
    }
}

// Fetch the 30 most recent stories from the database.
async function getLatestThirtyRecentStories() {
    const query = `SELECT * FROM stories ORDER BY time DESC LIMIT 30`;
    const [rows] = await db.query(query);
    return rows;
}

// Insert scraped stories. INSERT IGNORE skips rows that violate the
// UNIQUE(title, url) constraint, so already-seen stories are quietly ignored
// instead of throwing and aborting the rest of the batch.
async function saveStoriesToDB(merged) {
    const query = `INSERT IGNORE INTO stories (title, url, time, points, author) VALUES (?, ?, ?, ?, ?)`;
    const conn = await db.getConnection();

    try {
        for (const story of merged) {
            // HN's time attribute looks like "2026-06-23T05:55:01 1750658101"
            // (ISO datetime + unix timestamp); we only need the datetime part.
            const [datetimeString] = story.time.split(' ');
            const datetime = datetimeString;
            await conn.execute(query, [story.title, story.url, datetime, story.points, story.author]);
        }
    } catch (error) {
        console.error("Error executing query:", error);
    } finally {
        conn.release();
    }
}

module.exports = scrapeHackerNews;
