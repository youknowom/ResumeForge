const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

const DEFAULT_TAILOR_MODEL = "qwen/qwen3-next-80b-a3b-instruct:free";
const DEFAULT_COMPANY_MODEL = "meta-llama/llama-3.3-70b-instruct:free";

const LOCKED_SYSTEM_PROMPT = `You are editing a LaTeX resume to better match a specific job description.

STRICT RULES:
1. You may only rewrite, reorder, or re-emphasize CONTENT that already exists in the resume: bullet point phrasing, which existing skills are listed first, which existing bullets are emphasized. 
2. You must NEVER invent new skills, tools, technologies, projects, metrics, numbers, or claims that are not already present in the source resume in some form.
3. You must NEVER change LaTeX structural commands, package imports, document class, spacing commands, or section ordering/formatting — only edit the text arguments inside existing commands (e.g. inside \\item{...} or \\resumeItem{...}).
4. Preserve exactly one page of content — do not add sections or lengthen bullets beyond what reasonably fits the existing layout.
5. Escape any LaTeX special characters correctly if you introduce them (%, &, _, #) so the document still compiles.
6. Return ONLY the complete, valid, compilable .tex file — no explanation, no markdown fences, no commentary before or after.

If the job description implies a skill or requirement the resume does not support, do not add it — leave that section as-is rather than fabricate.

Job description:
{{JOB_DESCRIPTION}}

Resume LaTeX source:
{{RESUME_TEX}}`;

function getApiKey() {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured on the server.");
  }
  return apiKey;
}

function getTailorModel() {
  return process.env.OPENROUTER_TAILOR_MODEL || DEFAULT_TAILOR_MODEL;
}

function getCompanyModel() {
  return process.env.OPENROUTER_COMPANY_MODEL || DEFAULT_COMPANY_MODEL;
}

function buildTailorPrompt(jobDescription, resumeTex) {
  return LOCKED_SYSTEM_PROMPT.replace("{{JOB_DESCRIPTION}}", jobDescription).replace(
    "{{RESUME_TEX}}",
    resumeTex
  );
}

async function chatCompletion({ model, system, user, maxTokens, responseFormat }) {
  const headers = {
    Authorization: `Bearer ${getApiKey()}`,
    "Content-Type": "application/json",
    "HTTP-Referer": process.env.OPENROUTER_SITE_URL || "https://github.com/resumeforge",
    "X-OpenRouter-Title": process.env.OPENROUTER_APP_NAME || "ResumeForge",
  };

  const body = {
    model,
    max_tokens: maxTokens,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
  };

  if (responseFormat) {
    body.response_format = responseFormat;
  }

  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      data?.error?.message ||
      data?.message ||
      `OpenRouter request failed (${response.status}).`;
    throw new Error(message);
  }

  const content = data?.choices?.[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("OpenRouter returned an empty response.");
  }

  return content;
}

async function tailorResumeTex(jobDescription, resumeTex) {
  const { stripMarkdownFences } = require("./latex");
  const system = buildTailorPrompt(jobDescription, resumeTex);

  const content = await chatCompletion({
    model: getTailorModel(),
    system,
    user: "Apply the instructions and return the tailored LaTeX resume.",
    maxTokens: 8192,
  });

  return stripMarkdownFences(content);
}

async function extractCompanyName(jobDescription) {
  const content = await chatCompletion({
    model: getCompanyModel(),
    system:
      'Extract the hiring company name from the job description. Return JSON only: {"companyName":"..."}. Use PascalCase or hyphenated short form with no spaces (e.g. Capgemini, Tata-Consultancy). If uncertain, return {"companyName":""}.',
    user: jobDescription.slice(0, 8000),
    maxTokens: 64,
    responseFormat: { type: "json_object" },
  });

  try {
    const parsed = JSON.parse(content.trim());
    return typeof parsed.companyName === "string" ? parsed.companyName.trim() : "";
  } catch {
    const match = content.match(/"companyName"\s*:\s*"([^"]*)"/);
    return match ? match[1].trim() : "";
  }
}

module.exports = {
  tailorResumeTex,
  extractCompanyName,
};
