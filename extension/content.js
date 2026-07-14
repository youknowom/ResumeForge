const JD_SELECTORS = [
  ".jobs-description__content",
  ".jobs-box__html-content",
  ".jobs-description-content__text",
  "#jobDescriptionText",
  ".jobsearch-JobComponent-description",
  ".styles_jd-desc-content__",
  "[class*='job-description']",
  "[class*='JobDescription']",
  "article",
];

function cleanText(text) {
  return text.replace(/\u00a0/g, " ").replace(/\s+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

function extractFromSelectors() {
  for (const selector of JD_SELECTORS) {
    const node = document.querySelector(selector);
    if (node && node.innerText && node.innerText.trim().length > 120) {
      return cleanText(node.innerText);
    }
  }
  return "";
}

function extractJobDescription() {
  const selected = window.getSelection()?.toString().trim();
  if (selected && selected.length > 80) {
    return cleanText(selected);
  }

  const fromSelectors = extractFromSelectors();
  if (fromSelectors) {
    return fromSelectors;
  }

  return "";
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "GET_JOB_DESCRIPTION") {
    sendResponse({ jobDescription: extractJobDescription() });
    return false;
  }
  return false;
});
