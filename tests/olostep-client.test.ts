import { describe, it, expect } from 'vitest';
import {
  validateAndSanitizeUrl,
  chunkTextContent,
  scrapeUrl,
  searchWeb,
  verifyLessonClaims,
} from '../lib/olostep/client';
import { getOlostepTelemetry, clearOlostepTelemetry } from '../lib/olostep/telemetry';

describe('Olostep Client & Source Grounding Module', () => {
  it('1. Blocks SSRF attempts and permits valid public URLs', () => {
    // Blocked URLs
    expect(validateAndSanitizeUrl('http://localhost:3000').valid).toBe(false);
    expect(validateAndSanitizeUrl('http://127.0.0.1/admin').valid).toBe(false);
    expect(validateAndSanitizeUrl('http://192.168.1.1/router').valid).toBe(false);
    expect(validateAndSanitizeUrl('http://10.0.0.5/api').valid).toBe(false);
    expect(validateAndSanitizeUrl('http://169.254.169.254/latest/meta-data').valid).toBe(false);
    expect(validateAndSanitizeUrl('ftp://example.com/file').valid).toBe(false);
    expect(validateAndSanitizeUrl('file:///etc/passwd').valid).toBe(false);

    // Permitted URLs
    const valid = validateAndSanitizeUrl('https://ncert.nic.in/textbook/pdf/jemh104.pdf');
    expect(valid.valid).toBe(true);
    expect(valid.url).toBe('https://ncert.nic.in/textbook/pdf/jemh104.pdf');
  });

  it('2. Chunks long textbook markdown into traceable source chunks with hashes', () => {
    const sampleMarkdown = `
# Section 1: Intro
This is the first concept of quadratic equations.

## Section 2: Discriminant
Discriminant D is b squared minus 4ac. When D is negative, roots are complex.
    `.trim();

    const chunks = chunkTextContent(
      sampleMarkdown,
      'https://ncert.nic.in/textbook/pdf/jemh104.pdf',
      'NCERT Quadratic Equations'
    );

    expect(chunks.length).toBeGreaterThanOrEqual(1);
    expect(chunks[0].sourceUrl).toBe('https://ncert.nic.in/textbook/pdf/jemh104.pdf');
    expect(chunks[0].sourceTitle).toBe('NCERT Quadratic Equations');
    expect(chunks[0].contentHash).toBeDefined();
    expect(chunks[0].content.length).toBeGreaterThan(0);
  });

  it('3. Successfully scrapes URL or returns verified pre-cached seed fixture with telemetry', async () => {
    clearOlostepTelemetry();
    const result = await scrapeUrl('https://ncert.nic.in/textbook/pdf/jemh104.pdf');

    expect(result.success).toBe(true);
    expect(result.markdown).toContain('Quadratic Equations');
    expect(result.title).toContain('NCERT');

    const logs = getOlostepTelemetry();
    expect(logs.length).toBeGreaterThan(0);
    expect(logs[0].endpoint).toBe('scrapes');
    expect(logs[0].status).toMatch(/SUCCESS|CACHED/);
  });

  it('4. Searches live web or falls back gracefully to curriculum sources', async () => {
    const res = await searchWeb('NCERT Class 10 Real Numbers Fundamental Theorem of Arithmetic', 3);
    expect(res.success).toBe(true);
    expect(res.links.length).toBeGreaterThanOrEqual(1);
    expect(res.links[0].url).toBeDefined();
  });

  it('5. Generates structured Claim Verification badge data', async () => {
    const verification = await verifyLessonClaims(
      'Discriminant D = b^2 - 4ac determines whether roots are real or distinct.',
      ['https://ncert.nic.in/textbook/pdf/jemh104.pdf']
    );

    expect(verification.badgeLabel).toContain('Verified against');
    expect(verification.claims.length).toBeGreaterThanOrEqual(1);
    expect(verification.supportedCount).toBeGreaterThanOrEqual(1);
  });
});
