import { sendEmail } from '../services/email.js';

export default async function shareRoute(req, res) {
  try {
    const { to, subject, summary } = req.body;
    if (!to || !summary) {
      return res.status(400).json({ error: 'Recipient and summary are required.' });
    }
    const subj = subject && subject.trim().length > 0 ? subject : 'Meeting Summary';
    await sendEmail({ to, subject: subj, html: `<pre style="font-family:inherit;white-space:pre-wrap;">${escapeHtml(summary)}</pre>` });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to send email.' });
  }
}

function escapeHtml(str='') {
  return str.replace(/[&<>"']/g, s => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[s]);
}