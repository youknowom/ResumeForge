# ResumeForge

Personal Chrome extension + Vercel backend that tailors your LaTeX resume to a job description using [OpenRouter](https://openrouter.ai/), compiles it with Tectonic, and downloads `Omkar_Bagul_<CompanyName>.pdf`.

## Assumptions

- **Backend host:** Vercel serverless (Node.js). Chosen for simple deploy and env vars.
- **LaTeX compile:** [`node-latex-compiler`](https://www.npmjs.com/package/node-latex-compiler) bundles a Tectonic binary for Linux on Vercel.
- **LLM provider:** [OpenRouter](https://openrouter.ai/) (OpenAI-compatible API, one key for many models).
- **Models:** `anthropic/claude-sonnet-4` for tailoring, `anthropic/claude-3.5-haiku` for company-name extraction (override via env).

## Project layout

```
ResumeForge/
├── extension/          # Chrome MV3 extension (load unpacked)
├── backend/            # Vercel serverless API
└── scripts/            # Utility scripts
```

## Backend setup

1. Install dependencies:

```bash
cd backend
npm install
```

2. Copy env file and set your OpenRouter key:

```bash
cp .env.example .env.local
```

Get an API key at [openrouter.ai/keys](https://openrouter.ai/keys), then set in `.env.local` (or Vercel project env):

- `OPENROUTER_API_KEY` — required
- `OPENROUTER_TAILOR_MODEL` — optional (default: `anthropic/claude-sonnet-4`)
- `OPENROUTER_COMPANY_MODEL` — optional (default: `anthropic/claude-3.5-haiku`)
- `RESUMEFORGE_SECRET` — optional shared secret; if set, extension must send `X-ResumeForge-Secret`

3. Run locally:

```bash
npm run dev
```

API endpoint: `http://localhost:3000/api/tailor`

For production deploy, use `npx vercel` (not `vercel dev` — the local dev server above is simpler).

4. Deploy:

```bash
npx vercel
```

Copy the deployed URL (e.g. `https://your-app.vercel.app/api/tailor`) into extension settings.

## Extension setup

1. Generate icons (once):

```bash
node scripts/generate-icons.js
```

2. Load in Chrome:

- Open `chrome://extensions`
- Enable **Developer mode**
- **Load unpacked** → select the `extension/` folder

3. Open extension **Settings** (link in popup footer):

- Set **Backend URL** to your deployed `/api/tailor` endpoint
- Optionally set **Backend secret** if you configured `RESUMEFORGE_SECRET`
- Your base `.tex` is pre-seeded on first install; edit here if needed

## Usage

1. Open a job listing on LinkedIn, Indeed, or Naukri (or paste JD manually).
2. Click the ResumeForge extension icon.
3. Job description auto-fills when possible; otherwise paste it.
4. Click **Tailor Resume**.
5. PDF downloads as `Omkar_Bagul_<CompanyName>.pdf`.
6. If company name could not be extracted, enter it in the field and click **Tailor Resume** again to download.

## Error states

- **Compile failed** — popup shows the raw Tectonic log; the original resume is not downloaded.
- **Network/API errors** — plain error text; no automatic retries.

## API

`POST /api/tailor`

```json
{
  "resumeTex": "...",
  "jobDescription": "..."
}
```

Success:

```json
{
  "pdfBase64": "...",
  "companyName": "Capgemini"
}
```

Compile failure (`422`):

```json
{
  "error": "compile_failed",
  "compileError": "...",
  "tailoredTex": "..."
}
```

## Notes

- First compile on Vercel may be slow while Tectonic fetches LaTeX packages.
- Vercel Hobby plan limits function duration to 10s; Pro allows 60s (configured in `vercel.json`). Upgrade if compiles time out.
- `resume.cls` is bundled server-side; do not remove it from `backend/latex/`.
