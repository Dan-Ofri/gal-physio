import { test, expect } from '@playwright/test';
import worker from '../worker/index.js';
import { SITE } from '../src/data/site';

// worker/index.js called directly: no browser, no Cloudflare, no email sent.
const lead = { name: 'דנה כהן', phone: '050-123-4567', message: 'כאב בגב', botcheck: false };

async function post(
  data: unknown,
  { origin = SITE.url as string, method = 'POST', allowed = true, fails = false } = {}
) {
  const sent: Record<string, string>[] = [];
  const env = {
    LEAD_LIMIT: { limit: async () => ({ success: allowed }) },
    LEAD_EMAIL: {
      send: async (email: Record<string, string>) => {
        if (fails) throw Object.assign(new Error('refused'), { code: 'E_TEST' });
        sent.push(email);
      },
    },
    ASSETS: { fetch: async () => new Response('asset') },
  };
  const request = new Request(`${SITE.url}/api/lead`, {
    method,
    headers: { Origin: origin },
    body: method === 'POST' ? (typeof data === 'string' ? data : JSON.stringify(data)) : undefined,
  });
  const response = await worker.fetch(request, env);
  return { status: response.status, body: await response.json(), sent };
}

test.describe('Lead copy worker', () => {
  test('emails the lead to Gal', async () => {
    const { status, body, sent } = await post(lead);
    expect(status).toBe(200);
    expect(body).toEqual({ success: true });
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe(SITE.email);
    expect(sent[0].subject).toBe('פנייה חדשה מהאתר: דנה כהן');
    for (const part of [sent[0].text, sent[0].html])
      for (const value of [lead.name, lead.phone, lead.message]) expect(part).toContain(value);
  });

  test('says so when no message was written', async () => {
    const { sent } = await post({ ...lead, message: '' });
    expect(sent[0].text).toContain('לא נכתבה הודעה');
  });

  test('keeps markup and line breaks from a visitor out of the email structure', async () => {
    const { sent } = await post({
      ...lead,
      name: 'דנה\r\nBcc: someone@example.com',
      message: '<img src=x>',
    });
    expect(sent[0].subject).not.toMatch(/[\r\n]/);
    expect(sent[0].html).not.toContain('<img');
  });

  test('refuses anything that is not a real submission from the site', async () => {
    const refused = [
      await post(lead, { origin: 'https://example.com' }),
      await post(lead, { method: 'GET' }),
      await post(lead, { allowed: false }),
      await post({ ...lead, botcheck: true }),
      await post({ ...lead, name: ' ' }),
      await post({ ...lead, phone: 'abc' }),
      await post('not json'),
      await post('null'),
      await post({ ...lead, message: 'x'.repeat(30_000) }),
    ];
    expect(refused.map((r) => r.status)).toEqual([403, 405, 429, 400, 400, 400, 400, 400, 413]);
    expect(refused.flatMap((r) => r.sent)).toEqual([]);
  });

  test('reports a failed email instead of claiming success', async () => {
    const { status, body } = await post(lead, { fails: true });
    expect(status).toBe(502);
    expect(body).toEqual({ success: false });
  });
});
