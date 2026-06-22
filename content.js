// content.js — Injected into ChatGPT page
// Reads and writes the ChatGPT prompt input box

console.log("[PromptShield] content.js loaded");

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {

  // ── GET PROMPT ──
  if (request.action === "GET_PROMPT") {
    // ChatGPT uses a contenteditable div with id="prompt-textarea"
    const inputBox = document.querySelector("#prompt-textarea");

    if (!inputBox) {
      console.warn("[PromptShield] Could not find #prompt-textarea");
      sendResponse({ prompt: "", error: "Input box not found" });
      return true;
    }

    const text = inputBox.innerText || inputBox.textContent || "";
    console.log("[PromptShield] Prompt captured:", text);
    sendResponse({ prompt: text.trim() });
    return true;
  }

  // ── SANITIZE AND REPLACE PROMPT ──
if (request.action === "SANITIZE_AND_REPLACE") {
  const inputBox = document.querySelector("#prompt-textarea");

  if (!inputBox) {
    console.warn("[PromptShield] Could not find #prompt-textarea for SET");
    sendResponse({ success: false });
    return true;
  }

  inputBox.focus();

  // Insert sanitized prompt
  inputBox.textContent = "";
  inputBox.textContent = request.text;
  

  // Notify React/ChatGPT
  inputBox.dispatchEvent(
    new InputEvent("input", {
      bubbles: true,
      inputType: "insertText",
      data: request.text
    })
  );

  console.log("[PromptShield] Prompt sanitized and replaced:", request.text);

  sendResponse({ success: true });
  return true;
}

});