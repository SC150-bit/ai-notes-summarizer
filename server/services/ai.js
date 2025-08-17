import dotenv from 'dotenv';
dotenv.config();

const AI_PROVIDER = (process.env.AI_PROVIDER || 'LOCAL').toUpperCase();

export async function generateSummary(text, userPrompt) {
  if (AI_PROVIDER === 'GROQ' && process.env.GROQ_API_KEY) {
    try {
      return await summarizeWithGroq(text, userPrompt);
    } catch (e) {
      console.warn('Groq failed, falling back to LOCAL:', e?.message);
    }
  }
  if (AI_PROVIDER === 'OPENAI' && process.env.OPENAI_API_KEY) {
    try {
      return await summarizeWithOpenAI(text, userPrompt);
    } catch (e) {
      console.warn('OpenAI failed, falling back to LOCAL:', e?.message);
    }
  }
  return localExtractiveSummary(text, userPrompt);
}

async function summarizeWithGroq(text, userPrompt) {
  const model = process.env.GROQ_MODEL || 'llama-3.1-70b-versatile';
  const system = 'You are an assistant that writes structured, executive-ready summaries. Use markdown headings and bullet points. Be accurate and concise.';
  const prompt = `${userPrompt}\n\nTRANSCRIPT:\n${text}`;

  const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt }
      ],
      temperature: 0.2
    })
  });
  if (!resp.ok) {
    const t = await resp.text();
    throw new Error('Groq error: ' + t);
  }
  const data = await resp.json();
  const content = data?.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error('Groq returned empty content');
  return content;
}

async function summarizeWithOpenAI(text, userPrompt) {
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const system = 'You are an assistant that writes structured, executive-ready summaries. Use markdown headings and bullet points. Be accurate and concise.';
  const prompt = `${userPrompt}\n\nTRANSCRIPT:\n${text}`;

  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt }
      ],
      temperature: 0.2
    })
  });
  if (!resp.ok) {
    const t = await resp.text();
    throw new Error('OpenAI error: ' + t);
  }
  const data = await resp.json();
  const content = data?.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error('OpenAI returned empty content');
  return content;
}

// Very small local extractive summarizer as fallback
function localExtractiveSummary(text, userPrompt) {
  const maxSentences = 10;
  const sentences = text
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean)
    .slice(0, 200);

  // trivial scoring: longer and containing keywords gets higher score
  const keywords = ['decision', 'decide', 'deadline', 'action', 'owner', 'next', 'plan', 'risk', 'issue'];
  const scored = sentences.map(s => {
    const lenScore = Math.min(s.length / 120, 1);
    const keyScore = keywords.reduce((acc, k) => acc + (s.toLowerCase().includes(k) ? 1 : 0), 0) / 4;
    return { s, score: lenScore + keyScore };
  });
  scored.sort((a, b) => b.score - a.score);
  const chosen = scored.slice(0, maxSentences).map(o => o.s);

  return `# Summary (Local Fallback)\n\n**Prompt:** ${userPrompt}\n\n- ` + chosen.join('\n- ');
}