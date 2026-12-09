// Vercel serverless function: sends the app's permissions to Claude and returns its JSON answer.
// The prompt is built here, on the server, so the endpoint can't be used as a general chatbot.
const CATS = ['Social Media','Communication','Camera & Photo','Gaming','Navigation','Shopping','Weather','Utility','Health & Fitness','Music & Audio','Finance & Banking','Productivity','Education','Personalization','Other'];
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f]/g, ' ').slice(0, n);

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(503).json({ error: 'AI is not configured on this server' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const app = body.app || {};
  const perms = Array.isArray(body.perms) ? body.perms.filter(p => /^[A-Za-z0-9_.]{1,100}$/.test(p)).slice(0, 80) : [];
  if (!perms.length) return res.status(400).json({ error: 'No valid permissions sent' });
  const category = CATS.includes(app.category) ? app.category : 'Other';
  const ar = body.lang === 'ar';

  const prompt = `You are an Android security analyst. Judge whether each declared permission is needed for this app's stated purpose.

App name: ${clean(app.name, 80)}
Category: ${category}
Description: ${clean(app.description, 400) || '(none)'}
Declared permissions:
${perms.map(p => '- ' + p).join('\n')}

Definitions:
- "expected": clearly needed for the stated purpose or a typical core feature, or a standard low-impact permission (e.g. INTERNET).
- "contextual": could be justified by a plausible optional feature of this kind of app, but the description does not confirm it.
- "unrelated": no stated or typical feature of this app needs it.
Rules: a sensitive permission can still be expected. Do not mark a permission unrelated just because it is sensitive. Do not claim the app is malicious; talk about potential risk.
${ar ? 'Write every "reason", the "summary", and each recommendation\'s "action" and "why" in formal Modern Standard Arabic (not dialect). Keep permission names in English.\n' : ''}Return ONLY a JSON object, no markdown:
{"permissions":[{"name":"PERMISSION_NAME","relevance":"expected|contextual|unrelated","reason":"one sentence tied to this app"}],"summary":"2-3 sentence overall security and privacy assessment","recommendations":[{"permission":"PERMISSION_NAME","action":"short imperative","why":"one sentence"}]}`;

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5', max_tokens: 2500, messages: [{ role: 'user', content: prompt }] })
    });
    const d = await r.json();
    if (!r.ok) return res.status(r.status === 429 ? 429 : 502).json({ error: (d.error && d.error.message) || 'AI request failed' });
    return res.status(200).json({ text: (d.content || []).filter(c => c.type === 'text').map(c => c.text).join('') });
  } catch (e) {
    return res.status(502).json({ error: 'Could not reach the AI service' });
  }
};
