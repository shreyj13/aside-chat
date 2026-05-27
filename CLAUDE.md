# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the App

```bash
node server.js
```

Then open `http://localhost:3000` in a browser (Express serves `index.html` as a static file from `.`). A free Groq API key from [console.groq.com](https://console.groq.com) is required — enter it in the settings bar at the bottom of the UI.

There is no build step, no bundler, no transpilation, and no test suite.

## Architecture

The project is a two-piece app with no framework:

**`server.js`** — Express proxy server. Its only job is to forward requests from the browser to `https://api.groq.com/openai/v1/chat/completions`, avoiding CORS. It also serves the frontend statically. The package uses `"type": "module"` (ESM), so `import`/`export` syntax is used throughout.

**`script.js`** — All client-side logic in vanilla JS. No modules; everything is global. Key state:
- `chats` — array of chat objects persisted to `localStorage`
- `currentChatId` — ID of the active chat
- `asideMode` — boolean tracking which input mode is active

**`index.html` / `style.css`** — App shell and dark-theme styles. The `marked` library is loaded from CDN for rendering Markdown in assistant messages.

**`test.html`** — Scratch file from early development (Hugging Face API test). Not part of the app.

## The Aside Mode Mechanic

The core feature: each stored message has an `isAside: boolean` flag. The `buildContext()` function in `script.js` filters which messages are sent to the AI on each request:

- **Main mode** (`asideMode = false`): only main-thread messages (`isAside: false`) are included in context. Aside messages are invisible to the AI.
- **Aside mode** (`asideMode = true`): *all* messages (both main and aside) are included.

This means the main thread is always visible to the AI regardless of mode, but aside messages only surface when the user is actively in aside mode. Aside assistant responses render with a red left border and have a collapse/expand button.

## Model & API

The backend calls Groq's `llama-3.1-8b-instant` model with `max_tokens: 1000` and `temperature: 0.7`. To change the model, edit the `model` field in `server.js:36`. Groq's API is OpenAI-compatible, so the response shape (`data.choices[0].message.content`) matches the OpenAI format.
