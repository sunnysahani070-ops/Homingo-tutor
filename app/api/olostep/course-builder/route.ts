import { NextRequest, NextResponse } from 'next/server';
import { mapSite, scrapeUrl, chunkTextContent, truncateContent } from '@/lib/olostep/client';
import { GroundedLesson } from '@/lib/olostep/types';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url, maxPages = 4 } = body;

    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'Valid site URL is required' }, { status: 400 });
    }

    // 1. Map website to discover subpages
    const mapRes = await mapSite(url, 10);
    const discoveredUrls = mapRes.success && mapRes.urls.length > 0 ? mapRes.urls : [url];

    // Pick up to maxPages unique URLs to scrape
    const targetUrls = Array.from(new Set([url, ...discoveredUrls])).slice(0, maxPages);

    const lessons: GroundedLesson[] = [];

    // 2. Scrape target pages
    for (const pageUrl of targetUrls) {
      const scrapeRes = await scrapeUrl(pageUrl);
      if (scrapeRes.success && scrapeRes.markdown) {
        const truncated = truncateContent(scrapeRes.markdown, 8000);
        const chunks = chunkTextContent(truncated, pageUrl, scrapeRes.title, 1000);

        lessons.push({
          id: `lesson_${lessons.length + 1}_${Date.now()}`,
          title: scrapeRes.title,
          sourceUrl: pageUrl,
          sourceDomain: new URL(pageUrl).hostname,
          chunks,
          keyTopics: chunks.slice(0, 3).map((c) => c.content.slice(0, 50)),
          lastFetchedAt: new Date().toISOString(),
        });
      }
    }

    if (lessons.length === 0) {
      return NextResponse.json({ error: 'Failed to build course lessons from provided site.' }, { status: 422 });
    }

    return NextResponse.json({
      success: true,
      siteUrl: url,
      discoveredUrlsCount: mapRes.urlsCount || discoveredUrls.length,
      discoveredUrls,
      lessons,
      totalChunksCount: lessons.reduce((acc, l) => acc + l.chunks.length, 0),
    });
  } catch (err: any) {
    console.error('[API /api/olostep/course-builder Error]:', err);
    return NextResponse.json({ error: err.message || 'Course builder failed' }, { status: 500 });
  }
}
