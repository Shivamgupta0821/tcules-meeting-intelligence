# TCules UX Studio — Meeting Intelligence

A Next.js + Groq AI meeting action tracker. Paste meeting notes, extract structured tasks, edit statuses, view decisions/risks, and export a PDF report.

## Requirements
- Node.js 20.9+
- Groq API key

## Run locally
```bash
npm install
```
Create `.env.local` in the project root:
```env
GROQ_API_KEY=your_real_groq_key
GROQ_MODEL=llama-3.3-70b-versatile
```
Then:
```bash
npm run dev
```
Open http://localhost:3000

## Deploy to Vercel
1. Push this folder to a GitHub repository.
2. Import the repository at https://vercel.com/new.
3. In Project Settings → Environment Variables, add `GROQ_API_KEY` and optionally `GROQ_MODEL`.
4. Deploy. Never commit `.env.local`.

## Product architecture
Browser UI → Next.js API route (`/api/extract`) → Groq chat completions → JSON validation/normalization → task board. Task edits are tracked in client-side activity history and persisted in localStorage. PDF export is generated in the browser.

## Scope / limitations
- This is a fast assessment MVP. Task data is stored in the browser's localStorage, not a shared database. Different browsers/devices do not share tasks.
- Activity history starts when the AI-generated task is created in this app. It cannot reconstruct past status changes from meeting notes.
- Dates are extracted only when confidently resolvable; otherwise left blank for manual editing/verification.
- Add authentication, database persistence, team collaboration, rate limiting and audit logging before production use.
