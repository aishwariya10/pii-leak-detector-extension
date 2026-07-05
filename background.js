// background.js — Service Worker
// Proxies fetch requests to Flask backend (bypasses Chrome MV3 localhost restriction)

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {

  if (request.action === "ANALYZE_PROMPT") {
    fetch("https://aishwariya-m-pii-leak-detector.hf.space/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: request.prompt })
    })
    .then(res => res.json())
    .then(data => sendResponse({ success: true, data }))
    .catch(err => sendResponse({ success: false, error: err.message }));

    return true; // Keep message channel open for async response
  }

});