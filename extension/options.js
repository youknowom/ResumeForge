import { DEFAULT_RESUME_TEX } from "./default-resume.js";

const STORAGE_KEYS = {
  resumeTex: "resumeTex",
  backendUrl: "backendUrl",
  backendSecret: "backendSecret",
};

const backendUrlInput = document.getElementById("backend-url");
const backendSecretInput = document.getElementById("backend-secret");
const resumeTexInput = document.getElementById("resume-tex");
const saveBtn = document.getElementById("save-btn");
const status = document.getElementById("status");

async function loadSettings() {
  const stored = await chrome.storage.local.get(Object.values(STORAGE_KEYS));
  backendUrlInput.value = stored[STORAGE_KEYS.backendUrl] || "http://localhost:3000/api/tailor";
  backendSecretInput.value = stored[STORAGE_KEYS.backendSecret] || "";
  resumeTexInput.value = stored[STORAGE_KEYS.resumeTex] || DEFAULT_RESUME_TEX;
}

saveBtn.addEventListener("click", async () => {
  await chrome.storage.local.set({
    [STORAGE_KEYS.backendUrl]: backendUrlInput.value.trim(),
    [STORAGE_KEYS.backendSecret]: backendSecretInput.value.trim(),
    [STORAGE_KEYS.resumeTex]: resumeTexInput.value,
  });

  // Brief button confirmation flash
  saveBtn.classList.add("is-saved");
  setTimeout(() => saveBtn.classList.remove("is-saved"), 600);

  // Fade-in status text, then fade out after a beat
  status.textContent = "Saved.";
  status.classList.add("visible");
  clearTimeout(status._fadeTimer);
  status._fadeTimer = setTimeout(() => {
    status.classList.remove("visible");
  }, 1800);
});

loadSettings();
