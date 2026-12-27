const OLLAMA_URL = "http://localhost:11434";
const MODEL = "qwen2.5-coder:3b";
const statusBadge = document.getElementById("statusBadge");
const errorInput = document.getElementById("errorInput");
const analyzeBtn = document.getElementById("analyzeBtn");
const outputArea = document.getElementById("output");
const metericLabel = document.getElementById("metrics");
const statusEl = document.getElementById("status");

let activeController = null;

const TRIAGE_JSON_SCHEMA = {
  type: "object",
  properties: {
    severity: { type: "string", enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"] },
    summary: { type: "string" },
    root_cause: { type: "string" },
    suggested_fix: { type: "string" },
    next_steps: {
      type: "array",
      items: { type: "string" },
    },
  },
  required: [
    "severity",
    "summary",
    "root_cause",
    "suggested_fix",
    "next_steps",
  ],
};

function setStatus(message) {
  if (statusEl) {
    statusEl.textContent = message;
  }
}

async function checkModel() {
  try {
    const res = await fetch(`${OLLAMA_URL}/api/tags`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    const models = data.models || [];
    const hasModel = models.some((m) => m.name.startsWith("qwen2.5-coder"));

    if (hasModel) {
      statusBadge.textContent = `Online • ${MODEL}`;
      statusBadge.className = "badge online";
    } else {
      statusBadge.textContent = "Model missing";
      statusBadge.className = "badge offline";
    }
  } catch (err) {
    statusBadge.textContent = "Offline";
    statusBadge.className = "badge offline";
    console.error("Health check failed:", err);
  }
}

async function analyzeError() {
  const outputFormatEl = document.getElementById("modeSelect");
  const selectedFormat = outputFormatEl.value;

  console.log("Selected format:", selectedFormat);

  activeController = new AbortController();
  stopBtn.classList.remove("hidden");

  const promptText = errorInput.value.trim();
  if (!promptText) return;

  analyzeBtn.disabled = true;
  outputArea.classList.remove("empty");
  outputArea.textContent = "Calling local model...";
  metericLabel.textContent = "";

  try {
    const res = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: activeController.signal,
      body: JSON.stringify({
        model: MODEL,
        stream: true,
        prompt:
          selectedFormat === "json"
            ? `Analyze the following frontend error and return a JSON object with the following schema: ${JSON.stringify(TRIAGE_JSON_SCHEMA)}. Error: ${promptText}`
            : `Analyze the following frontend error. Respond strictly in bullet points using this exact format, with no intro or outro text:Root Cause:- Fix:-Error:${promptText}`,
      }),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    outputArea.textContent = " ";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop(); // save any half-finished line for next loop

      for (const line of lines) {
        if (!line.trim()) continue;
        const data = JSON.parse(line);
        if (data.response) {
          outputArea.textContent += data.response;
        }
      }
    }

    //Steam false
    // const data = await res.json();
    // console.log(data.response, "data");
    // outputArea.textContent = data.response || "Empty response";

    // if (data.eval_count && data.eval_duration) {
    //   const tokPerSec = ((data.eval_count / data.eval_duration) * 1e9).toFixed(
    //     1,
    //   );
    //   metericLabel.textContent = `${data.eval_count} tokens • ${tokPerSec} tok/s`;
    // }
  } catch (err) {
    outputArea.textContent = `Request failed: ${err.message}`;
    if (err.name === "AbortError") {
      setStatus("[Generation stopped]");
    } else {
      setStatus(`Error: ${err.message}`);
    }
  } finally {
    analyzeBtn.disabled = false;
    stopBtn.classList.add("hidden");
    activeController = null;
  }
}

stopBtn.addEventListener("click", () => {
  if (activeController) {
    activeController.abort();
  }
});
analyzeBtn.addEventListener("click", analyzeError);
checkModel();
