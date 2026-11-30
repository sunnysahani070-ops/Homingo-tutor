import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { scrapeUrl, createSchedule } from '@/lib/olostep/client';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sourceUrl, currentHash, scheduleWeekly } = body;

    if (!sourceUrl || typeof sourceUrl !== 'string') {
      return NextResponse.json({ error: 'Valid source URL is required' }, { status: 400 });
    }

    // 1. Force fresh scrape to compare live hash
    const freshScrape = await scrapeUrl(sourceUrl, { forceFresh: true });

    if (!freshScrape.success) {
      return NextResponse.json({ error: freshScrape.error || 'Failed to check source freshness' }, { status: 422 });
    }

    const liveHash = crypto.createHash('sha256').update(freshScrape.markdown).digest('hex').substring(0, 16);
    const hasChanged = Boolean(currentHash && currentHash !== liveHash);

    let scheduleId: string | undefined;
    if (scheduleWeekly) {
      const scheduleRes = await createSchedule(sourceUrl, 'every week on Monday at 9am');
      scheduleId = scheduleRes.scheduleId;
    }

    return NextResponse.json({
      success: true,
      sourceUrl,
      liveHash,
      hasChanged,
      changeNotice: hasChanged ? 'Source updated, re-learn this part' : 'Source is fresh and verified',
      scheduleCreated: Boolean(scheduleId),
      scheduleId,
      checkedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('[API /api/olostep/freshness Error]:', err);
    return NextResponse.json({ error: err.message || 'Freshness check failed' }, { status: 500 });
  }
}
