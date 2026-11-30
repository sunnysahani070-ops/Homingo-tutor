import { describe, it, expect } from 'vitest';
import { GET as keepAliveGet } from '../app/api/cron/keep-alive/route';

describe('Supabase Keep-Alive Cron Endpoint', () => {
  it('successfully queries Supabase and returns a 200 keep-alive confirmation', async () => {
    const req = new Request('http://localhost:3000/api/cron/keep-alive', {
      method: 'GET',
    });

    const res = await keepAliveGet(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.message).toContain('Supabase keep-alive ping successful');
    expect(data.recordsFound).toBeGreaterThanOrEqual(1);
    expect(typeof data.latencyMs).toBe('number');
  });
});
