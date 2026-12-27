# Log & Stacktrace Triage Engine

A local-first diagnostic tool for analyzing logs and frontend stack traces with an Ollama model running entirely on your Windows machine.

https://github.com/user-attachments/assets/27ae02ca-eb11-4eb4-a8ea-f96dcccc808c

## Overview

Log & Stacktrace Triage Engine sends pasted errors and stack traces to Ollama instead of a cloud AI API. It is designed for privacy, predictable operating cost, and the typical 8 GB RAM Windows workstation.

- **100% local-first:** prompts and responses stay between the browser and your local Ollama server.
- **Zero cloud API cost:** no cloud model subscription or usage-based API fees are required.
- **Low-footprint target:** optimized for 8 GB RAM Windows machines.
- **Vanilla frontend:** the interface runs with HTML5, CSS3, and plain JavaScript.

## Features

- Real-time NDJSON streaming using `fetch`, `TextDecoder`, and Ollama's streaming response format.
- Instant generation cancellation with `AbortController`.
- **Plain Text** output mode for concise troubleshooting guidance.
- **Structured JSON** output mode with a constrained JSON schema.
- Pretty-printing for structured JSON responses.
- Raw fallback when model output is not valid JSON.
- Local model health detection and clear offline/model-missing status.

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Ollama
- `qwen2.5-coder:3b`

## Prerequisites

- Windows 10 or Windows 11
- [Ollama](https://ollama.com/) for Windows
- A modern browser
- About 8 GB of available system memory for comfortable operation

## Setup

1. Install Ollama for Windows.
2. Download the model:

   ```powershell
   ollama pull qwen2.5-coder:3b
   ```

3. Ensure Ollama is running and listening on:

   ```text
   http://127.0.0.1:11434
   ```

4. Verify that Ollama is running:

   ```powershell
   curl http://127.0.0.1:11434/api/tags
   ```

## Run Locally

The project has no build step or package dependencies.

1. Clone or download the project.
2. Open `index.html` in a browser.
3. Confirm that the status badge shows `Online`.
4. Paste an error or stack trace.
5. Choose **Plain Text** or **Structured JSON**.
6. Select **Analyze**.
7. Use **Stop** to cancel an in-progress response.

For the most reliable local browser behavior, serve the folder with a small static server:

```powershell
python -m http.server 8080
```

Then open `http://localhost:8080`.

## 8 GB RAM Optimization Notes

- Use one Ollama model at a time and stop other memory-heavy applications during analysis.
- Close unused browser tabs and development tools before generating a response.
- Keep pasted logs focused; omit repeated or unrelated frames when possible.
- The 3B model is a good balance for local CPU/GPU-constrained analysis, but response speed depends on available memory and hardware acceleration.
- Ollama and Windows may benefit from a system page file; avoid forcing RAM-hungry background services to remain active.
- Restart Ollama if memory usage remains high after several requests.

## Output Modes

### Plain Text

Plain Text is intended for direct, concise explanations of the root cause and fix.

### Structured JSON

Structured JSON requests a schema-constrained response containing:

- severity
- summary
- root_cause
- suggested_fix
- next_steps

The application pretty-prints valid JSON. If the model returns malformed or unexpected JSON, it preserves the raw response as fallback text.
