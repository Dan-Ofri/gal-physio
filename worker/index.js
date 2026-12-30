// The site's one server endpoint: POST /api/lead emails Gal a second copy of a
// contact form submission, straight from Cloudflare. Web3Forms stays the first
// route. Two real leads in December 2026 were recorded there and their emails
// never arrived, so the form uses two routes that share no mail provider.
// Nothing is stored here, and nothing from the form is ever logged.
import { SITE } from '../src/data/site.ts';

const SENDER = { email: 'leads@physiog.co.il', name: 'האתר של גל עופרי' };
const MAX_BODY = 20_000;

const reply = (status, success) =>
  Response.json({ success }, { status, headers: { 'Cache-Control': 'no-store' } });

const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

const escapeHtml = (text) =>
  text.replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]
  );

export function buildEmail({ name, phone, message }) {
  const note = 'זה עותק גיבוי שנשלח ישירות מהאתר. אותה פנייה אמורה להגיע גם מ־Web3Forms.';
  const body = message || 'לא נכתבה הודעה.';
  return {
    to: SITE.email,
    from: SENDER,
    // A line break in a subject could smuggle in another mail header.
    subject: `פנייה חדשה מהאתר: ${name.replace(/\s+/g, ' ')}`,
    text: `שם: ${name}\nטלפון: ${phone}\n\n${body}\n\n${note}`,
    html: `<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#292524">
<p><strong>שם:</strong> ${escapeHtml(name)}<br>
<strong>טלפון:</strong> <a href="tel:${phone.replace(/[^\d+]/g, '')}" dir="ltr">${escapeHtml(phone)}</a></p>
<p style="white-space:pre-wrap">${escapeHtml(body)}</p>
<p style="font-size:13px;color:#57534e">${note}</p>
</div>`,
  };
}

async function handleLead(request, env) {
  if (request.method !== 'POST') return reply(405, false);
  // Browsers always send Origin on a POST, so this keeps other sites out.
  if (request.headers.get('Origin') !== new URL(request.url).origin) return reply(403, false);

  const visitor = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (!(await env.LEAD_LIMIT.limit({ key: visitor })).success) return reply(429, false);

  const raw = await request.text();
  if (raw.length > MAX_BODY) return reply(413, false);
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return reply(400, false);
  }

  if (data?.botcheck) return reply(400, false);
  const name = clean(data?.name, 200);
  const phone = clean(data?.phone, 40);
  const digits = phone.replace(/\D/g, '').length;
  // The same phone rule as the form in Contact.astro.
  if (!name || /[^\d\s\-+().]/.test(phone) || digits < 9 || digits > 15) return reply(400, false);

  try {
    await env.LEAD_EMAIL.send(buildEmail({ name, phone, message: clean(data.message, 5000) }));
    return reply(200, true);
  } catch (error) {
    // The code only: an error message can quote the email it failed to send.
    console.error('Lead copy was not sent:', error?.code ?? error?.name ?? 'unknown');
    return reply(502, false);
  }
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/api/lead') return handleLead(request, env);
    return env.ASSETS.fetch(request);
  },
};
