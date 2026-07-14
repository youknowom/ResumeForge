import { DEFAULT_RESUME_TEX } from "./default-resume.js";

const STORAGE_KEYS = {
  resumeTex: "resumeTex",
  backendUrl: "backendUrl",
  backendSecret: "backendSecret",
  seeded: "seeded",
};

chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.local.get([STORAGE_KEYS.seeded, STORAGE_KEYS.resumeTex]);
  if (!stored[STORAGE_KEYS.seeded] && !stored[STORAGE_KEYS.resumeTex]) {
    await chrome.storage.local.set({
      [STORAGE_KEYS.resumeTex]: DEFAULT_RESUME_TEX,
      [STORAGE_KEYS.backendUrl]: "http://localhost:3000/api/tailor",
      [STORAGE_KEYS.seeded]: true,
    });
  }
});
