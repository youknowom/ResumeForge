const fs = require("fs");
const path = require("path");
const { compileResumeTex } = require("../lib/latex");

async function main() {
  const resumePath = path.join(__dirname, "..", "..", "extension", "default-resume.js");
  const source = fs.readFileSync(resumePath, "utf8");
  const match = source.match(/export const DEFAULT_RESUME_TEX = String\.raw`([\s\S]*)`;/);

  if (!match) {
    throw new Error("Could not read DEFAULT_RESUME_TEX from extension/default-resume.js");
  }

  const tex = match[1];
  const result = await compileResumeTex(tex);
  console.log("status:", result.status);
  console.log("pdf bytes:", result.pdfBuffer?.length ?? 0);

  if (result.status !== "success") {
    console.log("stderr:", (result.stderr || result.error || "").slice(0, 800));
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
