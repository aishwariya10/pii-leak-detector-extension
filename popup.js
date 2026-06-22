// popup.js
console.log("[PromptShield] popup.js loaded");

const COLORS = {
  NAME: '#f59e0b',
  EMAIL: '#3b82f6',
  PHONE: '#10b981',
  CARD: '#ef4444',
  ACCOUNT: '#8b5cf6',
  ADDRESS: '#06b6d4',
  CITY: '#f97316',
  PAN: '#f43f5e',
  AADHAAR: '#14b8a6'
};

const RISK_COLORS = {
  SAFE: '#10b981',
  LOW: '#10b981',
  MEDIUM: '#f59e0b',
  HIGH: '#f97316',
  CRITICAL: '#ef4444'
};

document.addEventListener("DOMContentLoaded", () => {

  document.getElementById("scanBtn").addEventListener("click", async () => {

    const btn = document.getElementById("scanBtn");
    const prog = document.getElementById("prog");
    const errBox = document.getElementById("errBox");

    errBox.style.display = "none";
    document.getElementById("results").style.display = "none";

    btn.disabled = true;
    btn.textContent = "Scanning...";
    prog.style.display = "block";

    try {

      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true
      });

      if (
        !tab.url.includes("chatgpt.com") &&
        !tab.url.includes("chat.openai.com")
      ) {
        showError("Please open ChatGPT first.");
        resetBtn(btn, prog);
        return;
      }

      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content.js"]
      });

      chrome.tabs.sendMessage(
        tab.id,
        { action: "GET_PROMPT" },
        (response) => {

          if (chrome.runtime.lastError) {
            showError("Could not connect to ChatGPT.");
            resetBtn(btn, prog);
            return;
          }

          if (!response || response.error) {
            showError("Could not read prompt.");
            resetBtn(btn, prog);
            return;
          }

          const prompt = response.prompt;

          if (!prompt) {
            showError("Prompt box is empty.");
            resetBtn(btn, prog);
            return;
          }

          chrome.runtime.sendMessage(
            {
              action: "ANALYZE_PROMPT",
              prompt: prompt
            },
            (res) => {

              if (chrome.runtime.lastError) {
                showError(chrome.runtime.lastError.message);
                resetBtn(btn, prog);
                return;
              }

              if (!res || !res.success) {
                showError(
                  res?.error ||
                  "Cannot connect to Flask server."
                );
                resetBtn(btn, prog);
                return;
              }

              renderResults(res.data);

              resetBtn(btn, prog);
            }
          );
        }
      );

    } catch (err) {
      showError(err.message);
      resetBtn(btn, prog);
    }

  });

}); // <-- THIS WAS MISSING

function renderResults(data) {

  const entities = data.entities || [];
  const risk = data.risk || {
    level: "SAFE",
    score: 0
  };

  const safePrompt = data.safe_prompt || "";

  const score = Number(risk.score || 0);
  const level = risk.level || "SAFE";

  document.getElementById("rScore").textContent =
    score.toFixed(2);

  document.getElementById("rScore").style.color =
    RISK_COLORS[level] || "#888";

  const tagsEl = document.getElementById("etags");
  tagsEl.innerHTML = "";

  if (!entities.length) {

    tagsEl.innerHTML =
      '<span style="color:#5a5a7a;font-size:10px;">No PII detected ✓</span>';

  } else {

    entities.forEach(entity => {

      const color =
        COLORS[entity.type] || "#888";

      tagsEl.innerHTML += `
        <span class="etag"
          style="
            color:${color};
            border-color:${color}33;
            background:${color}11;
          ">
          <span class="edot"
            style="background:${color}">
          </span>
          ${entity.type}
        </span>
      `;
    });
  }

  document.getElementById("safePrompt").value =
    safePrompt;

  document.getElementById("results").style.display =
    "block";

  // Auto replace inside ChatGPT
  if (!safePrompt) {
  console.warn("[PromptShield] No safe prompt returned");
  return;
}

  chrome.tabs.query(
    {
      active: true,
      currentWindow: true
    },
    ([tab]) => {

      chrome.tabs.sendMessage(
        tab.id,
        {
          action: "SANITIZE_AND_REPLACE",
          text: safePrompt
        },
        () => {
          console.log(
            "[PromptShield] Prompt replaced successfully"
          );
        }
      );
    }
  );
}

function showError(msg) {

  const box = document.getElementById("errBox");

  box.textContent = "⚠ " + msg;
  box.style.display = "block";
}

function resetBtn(btn, prog) {

  btn.disabled = false;

  btn.innerHTML =
    "▶ &nbsp; RUN PII SCANNER";

  prog.style.display = "none";
}


// popup.js
/*console.log("[PII Detector] popup.js loaded");

//const COLORS = {
  NAME:    '#f59e0b',
  EMAIL:   '#3b82f6',
  PHONE:   '#10b981',
  CARD:    '#ef4444',
  ACCOUNT: '#8b5cf6',
  ADDRESS: '#06b6d4',
  CITY:    '#f97316'
};

const RISK_COLORS = {
  SAFE:     '#10b981',
  LOW:      '#10b981',
  MEDIUM:   '#f59e0b',
  HIGH:     '#f97316',
  CRITICAL: '#ef4444'
};

document.addEventListener("DOMContentLoaded", () => {

  // ── SCAN BUTTON ──
  document.getElementById("scanBtn").addEventListener("click", async () => {
    const btn    = document.getElementById("scanBtn");
    const prog   = document.getElementById("prog");
    const errBox = document.getElementById("errBox");

    // Reset
    errBox.style.display = "none";
    document.getElementById("results").style.display = "none";
    btn.disabled = true;
    btn.textContent = "Scanning...";
    prog.style.display = "block";

    try {
      // Step 1 — Get active tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      if (!tab.url.includes("chatgpt.com") && !tab.url.includes("chat.openai.com")) {
        showError("Please open this extension on chatgpt.com");
        resetBtn(btn, prog);
        return;
      }

      // Step 2 — Inject content.js
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content.js"]
      });

      // Step 3 — Get prompt from ChatGPT
      chrome.tabs.sendMessage(tab.id, { action: "GET_PROMPT" }, async (response) => {

        if (chrome.runtime.lastError) {
          showError("Could not connect to ChatGPT tab. Refresh the page and try again.");
          resetBtn(btn, prog);
          return;
        }

        if (!response || response.error) {
          showError("Could not read ChatGPT input box. Make sure you're on chatgpt.com");
          resetBtn(btn, prog);
          return;
        }

        const prompt = response.prompt;

        if (!prompt) {
          showError("ChatGPT input is empty. Type something first!");
          resetBtn(btn, prog);
          return;
        }

        // Step 4 — Send to Flask via background.js (bypasses localhost restriction)
        chrome.runtime.sendMessage({ action: "ANALYZE_PROMPT", prompt }, (res) => {

          if (chrome.runtime.lastError) {
            showError("Background script error: " + chrome.runtime.lastError.message);
            resetBtn(btn, prog);
            return;
          }

          if (!res || !res.success) {
            showError("Flask error: " + (res?.error || "Cannot reach 127.0.0.1:5000. Is Flask running?"));
            resetBtn(btn, prog);
            return;
          }

          // Step 5 — Render results
          renderResults(res.data, prompt);
          resetBtn(btn, prog);
        });

      });

    } catch (err) {
      showError("Error: " + err.message);
      resetBtn(btn, prog);
    }
  });


// ── RENDER RESULTS ──
function renderResults(data, originalPrompt) {
  const entities        = data.entities        || [];
  const risk            = data.risk            || { level: "SAFE", score: 0 };
  const safe_prompt     = data.safe_prompt     || "";

  const level = risk.level || "SAFE";
  const score = typeof risk.score === "number" ? risk.score : 0;
  const color = RISK_COLORS[level] || "#888";

  // Auto replace in ChatGPT
chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
  chrome.tabs.sendMessage(tab.id, {
    action: "SANITIZE_AND_REPLACE",
    text: safe_prompt
  });
});

  //  Risk Score
  document.getElementById("rScore").textContent = score.toFixed(2);
  document.getElementById("rScore").style.color = color;

  // Entity tags
  const tagsEl = document.getElementById("etags");
  tagsEl.innerHTML = "";
  if (!entities.length) {
    tagsEl.innerHTML = '<span style="color:#5a5a7a;font-size:10px;font-family:JetBrains Mono,monospace;">No PII detected ✓</span>';
  } else {
    entities.forEach(e => {
      const col = COLORS[e.type] || "#888";
      tagsEl.innerHTML += `
        <span class="etag" style="color:${col};border-color:${col}33;background:${col}11;">
          <span class="edot" style="background:${col}"></span>
          <span style="opacity:.6">${e.type}</span>&nbsp;${e.text}
        </span>`;
    });
  }

  // Safe Prompts
  document.getElementById("safePrompt").value = safe_prompt;

  // Show results
  document.getElementById("results").style.display = "block";
}

// ── HELPERS ──
function showError(msg) {
  const box = document.getElementById("errBox");
  box.textContent = "⚠ " + msg;
  box.style.display = "block";
}

function resetBtn(btn, prog) {
  btn.disabled = false;
  btn.innerHTML = "▶ &nbsp; SCAN &amp; DETECT PII";
  prog.style.display = "none";
} */