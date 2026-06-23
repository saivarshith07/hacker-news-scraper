// Shared domain types used across the app.

/**
 * A story exactly as scraped from the Hacker News page (before persistence).
 * `time` is HN's raw title attribute, e.g. "2026-06-23T05:55:01 1750658101",
 * or null when the page doesn't expose it.
 */
interface ScrapedStory {
  title: string;
  url: string;
  points: string;
  author: string;
  time: string | null;
}

/**
 * A story row as stored in / read back from MySQL. mysql2 maps the DATETIME
 * column to a JS `Date`. This is a closed shape — the mysql2 `RowDataPacket`
 * constraint is applied only at the query boundary (see story.service), not on
 * the domain model, so typos on these fields are still caught by the compiler.
 */
interface StoryRow {
  id: number;
  title: string;
  url: string;
  time: Date;
  points: string;
  author: string;
}

/** A story formatted for sending to clients, with `time` as a UTC string. */
interface StoryView {
  id: number;
  title: string;
  url: string;
  time: string;
  points: string;
  author: string;
}

/** Message envelope pushed to WebSocket clients. */
interface WsMessage {
  type: string;
  stories: StoryRow[] | StoryView[];
}

export type { ScrapedStory, StoryRow, StoryView, WsMessage };
