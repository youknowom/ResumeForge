const { tailorResumeTex, extractCompanyName } = require("../lib/openrouter");
const { compileResumeTex } = require("../lib/latex");

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-ResumeForge-Secret");
}

function unauthorized(res) {
  setCors(res);
  return res.status(401).json({ error: "Unauthorized." });
}

module.exports = async function handler(req, res) {
  setCors(res);

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed." });
  }

  const secret = process.env.RESUMEFORGE_SECRET;
  if (secret && req.headers["x-resumeforge-secret"] !== secret) {
    return unauthorized(res);
  }

  const { resumeTex, jobDescription } = req.body || {};

  if (!resumeTex || typeof resumeTex !== "string") {
    return res.status(400).json({ error: "resumeTex is required." });
  }

  if (!jobDescription || typeof jobDescription !== "string") {
    return res.status(400).json({ error: "jobDescription is required." });
  }

  const trimmedJd = jobDescription.trim();
  if (trimmedJd.length < 20) {
    return res.status(400).json({ error: "Job description is too short." });
  }

  try {
    const [tailoredTex, companyName] = await Promise.all([
      tailorResumeTex(trimmedJd, resumeTex),
      extractCompanyName(trimmedJd),
    ]);

    const compileResult = await compileResumeTex(tailoredTex);

    if (compileResult.status !== "success" || !compileResult.pdfBuffer) {
      const compileError = [
        compileResult.stderr,
        compileResult.stdout,
        compileResult.error,
      ]
        .filter(Boolean)
        .join("\n")
        .trim();

      return res.status(422).json({
        error: "compile_failed",
        compileError: compileError || "LaTeX compilation failed with no log output.",
        tailoredTex,
      });
    }

    return res.status(200).json({
      pdfBase64: compileResult.pdfBuffer.toString("base64"),
      companyName,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected server error.";
    return res.status(500).json({ error: message });
  }
};
