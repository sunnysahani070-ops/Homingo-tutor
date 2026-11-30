import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import { POST as intakePost } from '../app/api/olostep/intake/route';
import { POST as courseBuilderPost } from '../app/api/olostep/course-builder/route';
import { POST as verifyPost } from '../app/api/olostep/verify/route';
import { POST as freshnessPost } from '../app/api/olostep/freshness/route';
import { GET as liveEventsGet } from '../app/api/olostep/live-events/route';

function makeReq(url: string, body?: any, method: string = 'POST'): NextRequest {
  return new NextRequest(new URL(url, 'http://localhost:3000'), {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
}

describe('Olostep Source-Proof Tutor Integration Suite', () => {
  it('1. Single-page URL Intake: scrapes and chunks an NCERT source', async () => {
    const req = makeReq('http://localhost:3000/api/olostep/intake', {
      input: 'https://ncert.nic.in/textbook/pdf/jemh104.pdf',
    });

    const res = await intakePost(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.type).toBe('url_scrape');
    expect(data.lesson.title).toContain('Quadratic Equations');
    expect(data.chunks.length).toBeGreaterThanOrEqual(1);
    expect(data.sources).toContain('https://ncert.nic.in/textbook/pdf/jemh104.pdf');
  });

  it('2. Topic Search Intake: searches live curriculum and grounds content', async () => {
    const req = makeReq('http://localhost:3000/api/olostep/intake', {
      input: 'Quadratic Equations Nature of Roots Discriminant',
    });

    const res = await intakePost(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.type).toBe('topic_search');
    expect(data.chunks.length).toBeGreaterThanOrEqual(1);
    expect(data.sources.length).toBeGreaterThanOrEqual(1);
  });

  it('3. Multi-page Course Builder: maps website and builds structured lessons', async () => {
    const req = makeReq('http://localhost:3000/api/olostep/course-builder', {
      url: 'https://ncert.nic.in/textbook/pdf/jemh104.pdf',
      maxPages: 2,
    });

    const res = await courseBuilderPost(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.lessons.length).toBeGreaterThanOrEqual(1);
    expect(data.totalChunksCount).toBeGreaterThanOrEqual(1);
  });

  it('4. Claim Verification: produces structured verification badge data', async () => {
    const req = makeReq('http://localhost:3000/api/olostep/verify', {
      lessonText: 'The discriminant D = b^2 - 4ac of 2x^2 - 4x + 3 is -8, so it has no real roots.',
      sources: ['https://ncert.nic.in/textbook/pdf/jemh104.pdf'],
    });

    const res = await verifyPost(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.verification.badgeLabel).toContain('Verified against');
    expect(data.verification.claims.length).toBeGreaterThanOrEqual(1);
  });

  it('5. Source Freshness: checks content hash and returns change status', async () => {
    const req = makeReq('http://localhost:3000/api/olostep/freshness', {
      sourceUrl: 'https://ncert.nic.in/textbook/pdf/jemh104.pdf',
      currentHash: 'dummy_old_hash_123',
    });

    const res = await freshnessPost(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.sourceUrl).toBe('https://ncert.nic.in/textbook/pdf/jemh104.pdf');
    expect(data.liveHash).toBeDefined();
  });

  it('6. Live Telemetry: returns Olostep API call stream for the UI live panel', async () => {
    const res = await liveEventsGet();
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.success).toBe(true);
    expect(Array.isArray(data.events)).toBe(true);
    expect(data.events.length).toBeGreaterThanOrEqual(1);
  });
});
