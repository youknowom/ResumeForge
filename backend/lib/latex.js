const fs = require("fs");
const path = require("path");
const os = require("os");
const { compile } = require("node-latex-compiler");

const RESUME_CLS = path.join(__dirname, "..", "latex", "resume.cls");

function stripMarkdownFences(text) {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/^```(?:latex|tex)?\s*\n([\s\S]*?)\n```$/i);
  if (fenceMatch) {
    return fenceMatch[1].trim();
  }
  return trimmed;
}

async function compileResumeTex(texContent) {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "resumeforge-"));
  fs.copyFileSync(RESUME_CLS, path.join(workDir, "resume.cls"));
  fs.writeFileSync(path.join(workDir, "resume.tex"), texContent, "utf8");

  const result = await compile({
    texFile: path.join(workDir, "resume.tex"),
    outputDir: workDir,
    returnBuffer: true,
  });

  try {
    fs.rmSync(workDir, { recursive: true, force: true });
  } catch {
    // ignore cleanup errors
  }

  return result;
}

module.exports = {
  stripMarkdownFences,
  compileResumeTex,
};
