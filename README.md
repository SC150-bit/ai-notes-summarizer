# AI-Powered Meeting Notes Summarizer & Sharer (Ultra-Basic Full Stack)

A minimal full‑stack app that lets you **upload/paste a transcript**, **add a custom prompt**, **generate a summary (AI-powered with Groq or OpenAI, or local fallback)**, **edit it**, and **share via email**.

Frontend is intentionally very basic (one HTML page). Backend is Node.js (Express).

---

## Features
- Upload `.txt` transcript or paste text
- Add a custom instruction/prompt
- **Generate Summary** via:
  - **Groq** (LLMs via `GROQ_API_KEY`) **or**
  - **OpenAI** (`OPENAI_API_KEY`) **or**
  - **Local extractive fallback** (if no API key is set)
- Edit the generated summary before sending
- Share the summary via email (Nodemailer SMTP)
- Deployed-ready (Render/Railway) and easy to run locally

---

## Quick Start (Local)

### 1) Prereqs
- Node.js 18+

### 2) Setup
```bash
cd server
cp .env.example .env
# Open .env and fill in the values you want to use.
npm install
npm start
```
Visit: http://localhost:8080

> The server statically serves the client (no separate frontend build needed).

### 3) Environment Variables
Copy `.env.example` to `.env` and set any of the following:

```dotenv
# Choose your AI provider (GROQ | OPENAI). Defaults to LOCAL if not set.
AI_PROVIDER=GROQ

# Groq (https://console.groq.com/). Use any chat model you have access to.
GROQ_API_KEY=your_groq_key
GROQ_MODEL=llama-3.1-70b-versatile

# OpenAI (https://platform.openai.com/)
OPENAI_API_KEY=your_openai_key
OPENAI_MODEL=gpt-4o-mini

# Email (Nodemailer) – recommended to use Mailtrap for testing
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=587
SMTP_USER=your_user
SMTP_PASS=your_pass
FROM_EMAIL="AI Notes <no-reply@ainotes.local>"
```

If neither `GROQ_API_KEY` nor `OPENAI_API_KEY` is set, the app will use a **local extractive summarizer** as a fallback so you can still demo.

### 4) Test Email
Use Mailtrap credentials to avoid sending real emails while testing.

---

## API
- `POST /api/summarize` → `{ text, prompt }` → `{ summary }`
- `POST /api/share` → `{ to, subject, summary }` → `{ ok: true }`

---

## Deploy
- **Render**: Create a Web Service from `/server`, set environment variables, and the start command `npm start`. It serves static client too.
- **Railway/Heroku**: Same idea—point to `/server`, set env vars.

---

## Folder Structure
```
ai-notes-summarizer/
├── client/          # ultra-basic frontend (index.html, app.js, styles.css)
└── server/          # express backend
    ├── routes/
    │   ├── summarize.js
    │   └── share.js
    ├── services/
    │   ├── ai.js
    │   └── email.js
    ├── public/      # built at runtime from ../client
    ├── server.js
    ├── package.json
    └── .env.example
```