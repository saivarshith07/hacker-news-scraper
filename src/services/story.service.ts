// All database access for stories lives here, so the rest of the app never
// writes raw SQL.

import type { RowDataPacket } from 'mysql2';
import { pool } from '../db';
import { extractDatetime } from '../utils/time';
import { LATEST_STORIES_LIMIT, RECENT_WINDOW_MINUTES } from '../constants';
import type { ScrapedStory, StoryRow } from '../types';

// mysql2 requires query result generics to extend RowDataPacket[]. We apply
// that constraint only here, at the query boundary, so the exported StoryRow
// domain type stays a closed/typo-safe shape.
type StoryRows = (StoryRow & RowDataPacket)[];

const INSERT_SQL =
  'INSERT IGNORE INTO stories (title, url, time, points, author) VALUES (?, ?, ?, ?, ?)';

/**
 * Persist scraped stories. `INSERT IGNORE` skips rows that violate the
 * UNIQUE(title, url) constraint, so already-seen stories are quietly ignored
 * instead of aborting the batch. Stories without a usable timestamp are
 * skipped (we never store timeless rows).
 */
async function saveStories(stories: ScrapedStory[]): Promise<void> {
  const conn = await pool.getConnection();
  try {
    for (const story of stories) {
      const datetime = extractDatetime(story.time);
      if (!datetime) continue; // skip rows with no timestamp
      await conn.execute(INSERT_SQL, [
        story.title,
        story.url,
        datetime,
        story.points,
        story.author,
      ]);
    }
  } catch (error) {
    console.error('Error executing query:', error);
  } finally {
    conn.release();
  }
}

/** The N most recent stories, ordered newest-first. */
async function getLatestStories(
  limit: number = LATEST_STORIES_LIMIT,
): Promise<StoryRow[]> {
  const [rows] = await pool.query<StoryRows>(
    'SELECT * FROM stories ORDER BY time DESC LIMIT ?',
    [limit],
  );
  return rows;
}

/** Every stored story, ordered newest-first (used by the REST API). */
async function getAllStories(): Promise<StoryRow[]> {
  const [rows] = await pool.query<StoryRows>(
    'SELECT * FROM stories ORDER BY time DESC',
  );
  return rows;
}

/** Stories added within the last few minutes (sent to new WS clients). */
async function getRecentStories(
  minutes: number = RECENT_WINDOW_MINUTES,
): Promise<StoryRow[]> {
  const [rows] = await pool.query<StoryRows>(
    'SELECT * FROM stories WHERE time >= NOW() - INTERVAL ? MINUTE',
    [minutes],
  );
  return rows;
}

export { saveStories, getLatestStories, getAllStories, getRecentStories };
