import { NextRequest, NextResponse } from 'next/server';
import { scrapeUrl, searchWeb, chunkTextContent, truncateContent } from '@/lib/olostep/client';
import { GroundedLesson } from '@/lib/olostep/types';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { input, isUrl } = body;

    if (!input || typeof input !== 'string') {
      return NextResponse.json({ error: 'Input topic or URL is required' }, { status: 400 });
    }

    const trimmed = input.trim();
    const isUrlDetected = isUrl ?? /^https?:\/\//i.test(trimmed);

    // 1. URL INTAKE (Scrape single page)
    if (isUrlDetected) {
      const scrapeRes = await scrapeUrl(trimmed);

      if (!scrapeRes.success) {
        return NextResponse.json(
          { error: scrapeRes.error || 'Failed to scrape provided URL', url: trimmed },
          { status: 422 }
        );
      }

      const truncated = truncateContent(scrapeRes.markdown, 12000);
      const chunks = chunkTextContent(truncated, scrapeRes.url, scrapeRes.title, 1200);

      const lesson: GroundedLesson = {
        id: `lesson_${Date.now()}`,
        title: scrapeRes.title,
        sourceUrl: scrapeRes.url,
        sourceDomain: new URL(scrapeRes.url).hostname,
        chunks,
        keyTopics: chunks.slice(0, 5).map((c) => c.content.slice(0, 60)),
        lastFetchedAt: new Date().toISOString(),
      };

      return NextResponse.json({
        success: true,
        type: 'url_scrape',
        lesson,
        chunks,
        sources: [scrapeRes.url],
        sourceTitle: scrapeRes.title,
      });
    }

    // 2. PLAIN TOPIC INTAKE (Search web + Scrape top results)
    const searchQuery = trimmed.toLowerCase().includes('cbse') || trimmed.toLowerCase().includes('ncert')
      ? trimmed
      : `NCERT Class 10 CBSE ${trimmed}`;

    const searchRes = await searchWeb(searchQuery, 4);

    if (!searchRes.success || searchRes.links.length === 0) {
      return NextResponse.json(
        { error: searchRes.error || 'No relevant educational sources found' },
        { status: 404 }
      );
    }

    // Gather content from the top search links
    const primaryLink = searchRes.links[0];
    let combinedMarkdown = primaryLink.markdown || '';

    // If primary link lacked embedded markdown, scrape it
    if (!combinedMarkdown) {
      const directScrape = await scrapeUrl(primaryLink.url);
      if (directScrape.success) {
        combinedMarkdown = directScrape.markdown;
      }
    }

    // Include supplementary snippets from other links
    for (const link of searchRes.links.slice(1, 3)) {
      if (link.markdown) {
        combinedMarkdown += `\n\n---\n### Supplementary Source: ${link.title}\n${link.markdown.slice(0, 2000)}`;
      }
    }

    const truncated = truncateContent(combinedMarkdown, 12000);
    const chunks = chunkTextContent(truncated, primaryLink.url, primaryLink.title, 1200);

    const lesson: GroundedLesson = {
      id: `lesson_${Date.now()}`,
      title: `${trimmed} (CBSE Class 10)`,
      sourceUrl: primaryLink.url,
      sourceDomain: new URL(primaryLink.url).hostname,
      chunks,
      keyTopics: searchRes.links.map((l) => l.title),
      lastFetchedAt: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      type: 'topic_search',
      lesson,
      chunks,
      sources: searchRes.links.map((l) => l.url),
      sourceLinks: searchRes.links.map((l) => ({ url: l.url, title: l.title })),
    });
  } catch (err: any) {
    console.error('[API /api/olostep/intake Error]:', err);
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
