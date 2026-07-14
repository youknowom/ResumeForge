const STORAGE_KEYS = {
  resumeTex: "resumeTex",
  backendUrl: "backendUrl",
  backendSecret: "backendSecret",
};

const elements = {
  jd: document.getElementById("jd"),
  companyRow: document.getElementById("company-row"),
  company: document.getElementById("company"),
  tailorBtn: document.getElementById("tailor-btn"),
  status: document.getElementById("status"),
  errorDetail: document.getElementById("error-detail"),
  optionsLink: document.getElementById("options-link"),
};

let pendingPdfBase64 = null;

function setStatus(text, isError = false) {
  elements.status.textContent = text;
  elements.status.classList.toggle("is-error", isError);
}

function hideErrorDetail() {
  elements.errorDetail.classList.remove("visible");
  // Clear text after transition completes
  setTimeout(() => { elements.errorDetail.textContent = ""; }, 200);
}

function showErrorDetail(text) {
  elements.errorDetail.textContent = text;
  // Force reflow so the transition triggers
  void elements.errorDetail.offsetHeight;
  elements.errorDetail.classList.add("visible");
}

function sanitizeCompanyName(name) {
  return name
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function base64ToBlob(base64, mimeType) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

async function downloadPdf(base64, companyName) {
  const safeCompany = sanitizeCompanyName(companyName) || "Company";
  const filename = `Omkar_Bagul_${safeCompany}.pdf`;
  const blob = base64ToBlob(base64, "application/pdf");
  const url = URL.createObjectURL(blob);

  try {
    await chrome.downloads.download({
      url,
      filename,
      saveAs: false,
    });
    setStatus(`Downloaded ${filename}.`);
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
}

async function getSettings() {
  return chrome.storage.local.get([
    STORAGE_KEYS.resumeTex,
    STORAGE_KEYS.backendUrl,
    STORAGE_KEYS.backendSecret,
  ]);
}

async function tryAutofillJobDescription() {
  if (elements.jd.value.trim()) {
    return;
  }

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id || !tab.url) {
      return;
    }

    const isJobSite =
      tab.url.includes("linkedin.com") ||
      tab.url.includes("indeed.com") ||
      tab.url.includes("naukri.com");

    if (!isJobSite) {
      return;
    }

    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["content.js"],
    });

    const response = await chrome.tabs.sendMessage(tab.id, { type: "GET_JOB_DESCRIPTION" });
    if (response?.jobDescription) {
      elements.jd.value = response.jobDescription;
      // Brief highlight flash so user registers the auto-fill
      elements.jd.classList.remove("autofill-flash");
      void elements.jd.offsetHeight;
      elements.jd.classList.add("autofill-flash");
      elements.jd.addEventListener("animationend", () => {
        elements.jd.classList.remove("autofill-flash");
      }, { once: true });
    }
  } catch {
    // Content script may not be available on this page.
  }
}

async function handleTailorClick() {
  hideErrorDetail();
  pendingPdfBase64 = null;
  elements.companyRow.classList.remove("visible", "auto-detected");

  const jobDescription = elements.jd.value.trim();
  if (!jobDescription) {
    setStatus("Paste a job description first.", true);
    return;
  }

  const settings = await getSettings();
  const resumeTex = settings[STORAGE_KEYS.resumeTex];
  const backendUrl = settings[STORAGE_KEYS.backendUrl];
  const backendSecret = settings[STORAGE_KEYS.backendSecret];

  if (!resumeTex) {
    setStatus("Base resume is missing. Open settings and save your .tex file.", true);
    return;
  }

  if (!backendUrl) {
    setStatus("Backend URL is not configured. Open settings.", true);
    return;
  }

  elements.tailorBtn.disabled = true;
  elements.tailorBtn.classList.add("is-generating");
  setStatus("Generating…");

  try {
    const headers = { "Content-Type": "application/json" };
    if (backendSecret) {
      headers["X-ResumeForge-Secret"] = backendSecret;
    }

    const response = await fetch(backendUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({ resumeTex, jobDescription }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (data.error === "compile_failed") {
        setStatus("Compile failed.", true);
        showErrorDetail(data.compileError || "No compile log returned.");
        return;
      }

      setStatus(data.error || `Request failed (${response.status}).`, true);
      return;
    }

    pendingPdfBase64 = data.pdfBase64;
    const companyName = (data.companyName || "").trim();

    if (companyName) {
      await downloadPdf(pendingPdfBase64, companyName);
      pendingPdfBase64 = null;
      // Brief success flash on button
      elements.tailorBtn.classList.add("is-success");
      setTimeout(() => elements.tailorBtn.classList.remove("is-success"), 600);
      return;
    }

    elements.company.value = "Company";
    elements.companyRow.classList.add("visible", "auto-detected");
    setStatus("Enter company name, then press Enter or click Tailor Resume again to download.");
  } catch (err) {
    const message = err instanceof Error ? err.message : "Network request failed.";
    setStatus(message, true);
  } finally {
    elements.tailorBtn.disabled = false;
    elements.tailorBtn.classList.remove("is-generating");
  }
}

async function handleCompanyDownload() {
  if (!pendingPdfBase64) {
    return;
  }

  const companyName = elements.company.value.trim() || "Company";
  await downloadPdf(pendingPdfBase64, companyName);
  pendingPdfBase64 = null;
  elements.companyRow.classList.remove("visible", "auto-detected");
}

elements.tailorBtn.addEventListener("click", async () => {
  if (pendingPdfBase64 && elements.companyRow.classList.contains("visible")) {
    await handleCompanyDownload();
    return;
  }
  await handleTailorClick();
});

elements.company.addEventListener("keydown", async (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    await handleCompanyDownload();
  }
});

elements.optionsLink.addEventListener("click", (event) => {
  event.preventDefault();
  chrome.runtime.openOptionsPage();
});

tryAutofillJobDescription();
