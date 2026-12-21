# OS AI Backend Setup & Deployment Guide

## 1. Local Development

1. Copy `.env.example` to `.env` (never commit `.env`):
   ```bash
   cp .env.example .env
   ```
2. Set your server-side Gemini API key in `.env`:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   GEMINI_MODEL=gemini-2.5-flash
   PORT=4000
   CORS_ORIGIN=http://localhost:5173
   ```
   > **Security:** Never prefix `GEMINI_API_KEY` with `VITE_` or place it in frontend code. If `GEMINI_API_KEY` is omitted, OS AI automatically uses the local CV fallback mode.

3. Run the Express backend and Vite frontend in separate terminals:
   ```bash
   npm run server
   npm run dev
   ```
   Vite proxies `/api/*` requests to `http://localhost:4000` (configured in `vite.config.js`).

## 2. Production Deployment

Deploying the Vite frontend alone as a static site (for example, on Vercel static hosting) **does not** automatically run `backend/server.js`.

For live LLM streaming in production:
1. Host `backend/server.js` on a Node.js host (e.g., Render, Railway, Fly.io, or a Node server) with:
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` (optional, defaults to `gemini-2.5-flash`)
   - `PORT`
   - `CORS_ORIGIN` set to your deployed frontend origin
2. Route `/api/os-ai` from your frontend domain to the hosted Express backend (via reverse proxy / Vercel rewrites) so frontend requests remain same-origin.
3. If the backend is offline or unconfigured, OS AI safely falls back to Local CV Mode.
