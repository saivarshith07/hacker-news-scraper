// Time helpers for parsing Hacker News timestamps and formatting story rows
// for clients. Behaviour is intentionally identical to the original code.

import type { StoryRow, StoryView } from '../types';

/**
 * HN's time attribute looks like "2026-06-23T05:55:01 1750658101"
 * (ISO datetime + unix timestamp). We only persist the datetime part.
 */
function extractDatetime(hnTime: string | null): string | null {
  if (!hnTime) return null;
  const [datetime] = hnTime.split(' ');
  return datetime;
}

/** Format a stored time value as a UTC string (e.g. "Tue, 23 Jun 2026 05:55:01 GMT"). */
function toUtcString(time: Date | string): string {
  const date = new Date(`${time} UTC`);
  // Guard against unparseable input so clients never receive "Invalid Date".
  return Number.isNaN(date.getTime()) ? '' : date.toUTCString();
}

/**
 * Sort the latest story rows newest-first and format their timestamps to UTC
 * strings for sending to clients.
 */
function formatStoriesForClient(rows: StoryRow[]): StoryView[] {
  return [...rows]
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .map((row) => ({
      id: row.id,
      title: row.title,
      url: row.url,
      points: row.points,
      author: row.author,
      time: toUtcString(row.time),
    }));
}

export { extractDatetime, toUtcString, formatStoriesForClient };
