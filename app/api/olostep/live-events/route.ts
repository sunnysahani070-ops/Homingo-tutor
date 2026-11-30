import { NextResponse } from 'next/server';
import { getOlostepTelemetry } from '@/lib/olostep/telemetry';

export const dynamic = 'force-dynamic';

export async function GET() {
  const events = getOlostepTelemetry(30);
  return NextResponse.json({
    success: true,
    count: events.length,
    events,
    timestamp: new Date().toISOString(),
  });
}
