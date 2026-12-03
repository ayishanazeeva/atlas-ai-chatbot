# Atlas — AI Chatbot

A responsive, general-purpose AI chatbot built with Next.js, React, Tailwind CSS, and LangChain.js. Atlas uses Groq's `openai/gpt-oss-120b` by default, keeps conversation history for the current chat, and renders assistant replies as Markdown.

## Run locally

1. Install [Node.js](https://nodejs.org/) 20 or newer.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and set `GROQ_API_KEY` to your key from the [Groq console](https://console.groq.com/keys). Optionally set `GROQ_MODEL` to another model available to your account.
4. Start the development server with `npm run dev` and open [http://localhost:3000](http://localhost:3000).

The API key is read only by the server route at `app/api/chat/route.ts`; it is never sent to the browser. Do not commit `.env.local`. Each browser chat lives in page state and is sent as context for the next turn; use **New conversation** to clear it.

## Stack

- Next.js App Router and React
- Tailwind CSS 4 (with custom responsive interface styling)
- LangChain.js `ChatGroq`
- React Markdown and GitHub Flavored Markdown

## GitHub submission

Repository: [github.com/ayishanazeeva/atlas-ai-chatbot](https://github.com/ayishanazeeva/atlas-ai-chatbot)

Include a chatbot screenshot with your assignment submission.
