import { NextRequest, NextResponse } from 'next/server';
import { verifyLessonClaims } from '@/lib/olostep/client';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { lessonText, sources = [] } = body;

    if (!lessonText || typeof lessonText !== 'string') {
      return NextResponse.json({ error: 'Lesson text is required for verification' }, { status: 400 });
    }

    const verificationResult = await verifyLessonClaims(lessonText, sources);

    return NextResponse.json({
      success: true,
      verification: verificationResult,
    });
  } catch (err: any) {
    console.error('[API /api/olostep/verify Error]:', err);
    return NextResponse.json({ error: err.message || 'Verification failed' }, { status: 500 });
  }
}
