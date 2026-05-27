# Aside Chat

A minimal AI chat app with a unique **aside mode** — a side conversation thread that stays separate from your main AI context.

## The Idea

Normal chat apps give you one context window. Aside Chat lets you toggle between two:

- **Main Thread** — your primary conversation. The AI always remembers this.
- **Aside Mode** — a side channel for tangential questions, quick lookups, or thinking out loud. These messages are hidden from the AI when you're back in main mode.

This means you can ask a quick aside question without it polluting your main conversation's context.

## Getting Started

1. Get a free API key at [console.groq.com](https://console.groq.com)
2. Install dependencies and start the server:

```bash
npm install
node server.js
```

3. Open `http://localhost:3000` in your browser
4. Paste your Groq API key into the settings bar at the bottom and click **Save Key**

## Usage

- **+ New Chat** — start a fresh conversation
- **✏️ / 🗑️** — rename or delete the current chat
- **Main Thread / Aside Mode button** — toggle which thread your next message goes into
- Aside AI responses have a red left border and a **−** button to collapse them
- All chats are saved in your browser's `localStorage`

## Stack

- Frontend: Vanilla HTML/CSS/JS + [marked](https://github.com/markedjs/marked) for Markdown
- Backend: Node.js + Express (proxy to Groq API)
- Model: `llama-3.1-8b-instant` via [Groq](https://groq.com)
