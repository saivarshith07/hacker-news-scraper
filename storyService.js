// storyService.js
// Small data-access helper used by the REST API.

const db = require('./db');

// Return every stored story, newest first (used by GET /api/stories).
async function fetchStoriesFromDB() {
    const [rows] = await db.query('SELECT * FROM stories ORDER BY time DESC');
    return rows;
}

module.exports = { fetchStoriesFromDB };
