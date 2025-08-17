import { generateSummary } from '../services/ai.js';

export default async function summarizeRoute(req, res) {
  try {
    const { text, prompt } = req.body;
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'No transcript text provided.' });
    }
    const finalPrompt = prompt && prompt.trim().length > 0
      ? prompt.trim()
      : 'Summarize the transcript into concise bullet points with clear sections for Key Decisions, Action Items (with owners and deadlines if present), and Open Questions.';

    const summary = await generateSummary(text, finalPrompt);
    res.json({ summary });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to summarize.' });
  }
}