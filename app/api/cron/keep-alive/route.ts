import { NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/db/client';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const supabase = getServiceSupabase();
    const startTime = Date.now();

    // Query a single record from misconception_taxonomy to register active DB activity
    const { data, error } = await supabase
      .from('misconception_taxonomy')
      .select('id, chapter')
      .limit(1);

    if (error) {
      console.error('[Supabase Keep-Alive Error]:', error.message);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Supabase keep-alive ping successful. Project is active.',
      recordsFound: data?.length ?? 0,
      latencyMs: Date.now() - startTime,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('[Supabase Keep-Alive Exception]:', err.message);
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
