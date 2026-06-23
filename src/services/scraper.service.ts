// Scrapes the latest stories from Hacker News with Puppeteer, persists them,
// and returns the latest stories formatted for clients.
//
// Note: the `document` / `HTMLElement` references below run inside the browser
// via page.evaluate(); they rely on the "DOM" lib enabled in tsconfig.json.

import puppeteer from 'puppeteer';
import { HN_NEWEST_URL, SELECTORS } from '../constants';
import { formatStoriesForClient } from '../utils/time';
import { getLatestStories, saveStories } from './story.service';
import type { ScrapedStory, StoryView } from '../types';

async function scrapeHackerNews(): Promise<StoryView[]> {
  const browser = await puppeteer.launch({ headless: true });

  try {
    const page = await browser.newPage();
    await page.goto(HN_NEWEST_URL);

    // 1) Titles + links.
    const titles = await page.evaluate((sel) => {
      const elements = document.querySelectorAll(sel.titleLink);
      return Array.from(elements).map((el) => ({
        title: (el as HTMLElement).innerText,
        url: (el as HTMLAnchorElement).href,
      }));
    }, SELECTORS);

    // 2) Matching metadata (points, author, time) from each subline.
    const meta = await page.evaluate((sel) => {
      const elements = document.querySelectorAll(sel.subline);
      return Array.from(elements).map((span) => ({
        points: (span.querySelector(sel.score) as HTMLElement | null)?.innerText ?? '',
        author: (span.querySelector(sel.user) as HTMLElement | null)?.innerText ?? '',
        time: span.querySelector(sel.age)?.getAttribute('title') ?? null,
      }));
    }, SELECTORS);

    // 3) Merge by position (row N's title pairs with row N's metadata).
    const merged: ScrapedStory[] = titles.map((title, index) => ({
      ...title,
      ...meta[index],
    }));

    // 4) Persist, then return the latest stories formatted for clients.
    await saveStories(merged);
    const latest = await getLatestStories();
    return formatStoriesForClient(latest);
  } finally {
    // Always close the browser, even on error — otherwise every scheduled run
    // would leak a Chrome process.
    await browser.close();
  }
}

export { scrapeHackerNews };
