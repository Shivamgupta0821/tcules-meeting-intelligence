import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { notes } = await req.json();
    if (!notes || typeof notes !== 'string' || notes.trim().length < 10) return NextResponse.json({ error: 'Please enter a little more meeting context.' }, { status: 400 });
    if (!process.env.GROQ_API_KEY) return NextResponse.json({ error: 'Missing GROQ_API_KEY. Add it to .env.local and restart the server.' }, { status: 500 });
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const prompt = `You are a precise meeting action-item extraction engine. Today's date is ${today} (Asia/Kolkata). Resolve relative dates such as tomorrow or next Friday only when unambiguous; otherwise use null. Extract only facts explicitly supported by the notes. Never invent owners, dates, decisions or status. If missing, use null. Return ONLY valid JSON matching this schema: {"title":string,"summary":string,"decisions":string[],"risks":string[],"nextMeeting":string|null,"tasks":[{"id":string,"title":string,"description":string,"owner":string|null,"deadline":string|null,"priority":"High"|"Medium"|"Low","status":"todo"|"inprogress"|"done","sourceQuote":string|null}]}. Use ISO date YYYY-MM-DD only when the date can be resolved confidently from the notes; otherwise null. Status should default to todo unless the notes explicitly say work has started or is completed. Priority should reflect urgency/impact stated or clearly implied, otherwise Medium. Each task must be a concrete action, not a discussion topic. Keep summary concise. Notes:\n${notes}`;
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST', headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile', temperature: 0.1, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: 'You extract meeting information accurately. Output valid JSON only.' }, { role: 'user', content: prompt }] })
    });
    const data = await response.json();
    if (!response.ok) return NextResponse.json({ error: data?.error?.message || 'Groq request failed.' }, { status: response.status });
    const content = data.choices?.[0]?.message?.content;
    if (!content) return NextResponse.json({ error: 'The AI returned an empty response.' }, { status: 502 });
    const parsed = JSON.parse(content);
    parsed.tasks = Array.isArray(parsed.tasks) ? parsed.tasks.map((t: any, i: number) => ({ id: t.id || `task-${Date.now()}-${i}`, title: String(t.title || 'Untitled task'), description: String(t.description || ''), owner: t.owner || null, deadline: t.deadline || null, priority: ['High','Medium','Low'].includes(t.priority) ? t.priority : 'Medium', status: ['todo','inprogress','done'].includes(t.status) ? t.status : 'todo', sourceQuote: t.sourceQuote || null, history: [{ status: ['todo','inprogress','done'].includes(t.status) ? t.status : 'todo', at: new Date().toISOString(), note: 'Created from meeting notes' }] })) : [];
    return NextResponse.json(parsed);
  } catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : 'Unable to process notes.' }, { status: 500 }); }
}
