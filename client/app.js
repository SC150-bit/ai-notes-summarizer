async function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

document.getElementById('fileInput').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const text = await readFileAsText(f);
  document.getElementById('transcript').value = text;
});

document.getElementById('generateBtn').addEventListener('click', async () => {
  const text = document.getElementById('transcript').value.trim();
  const prompt = document.getElementById('prompt').value.trim();
  if (!text) {
    alert('Please paste a transcript or upload a .txt file.');
    return;
  }
  const btn = document.getElementById('generateBtn');
  btn.disabled = true; btn.textContent = 'Generating...';
  try {
    const resp = await fetch('/api/summarize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, prompt })
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || 'Failed to summarize');
    document.getElementById('summary').value = data.summary;
  } catch (e) {
    alert(e.message);
  } finally {
    btn.disabled = false; btn.textContent = 'Generate Summary';
  }
});

document.getElementById('sendBtn').addEventListener('click', async () => {
  const to = document.getElementById('email').value.trim();
  const subject = document.getElementById('subject').value.trim();
  const summary = document.getElementById('summary').value.trim();
  const status = document.getElementById('status');
  if (!to || !summary) {
    alert('Recipient and summary are required.');
    return;
  }
  const btn = document.getElementById('sendBtn');
  btn.disabled = true; btn.textContent = 'Sending...';
  status.textContent = '';
  try {
    const resp = await fetch('/api/share', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, subject, summary })
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || 'Failed to send');
    status.textContent = 'Email sent!';
  } catch (e) {
    status.textContent = 'Error: ' + e.message;
  } finally {
    btn.disabled = false; btn.textContent = 'Send Summary';
  }
});