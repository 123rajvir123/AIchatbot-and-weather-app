# Chatbot Frontend

React 19 + Vite frontend for the **AI Chatbot & Weather** app.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173. API requests to `/api/...` are proxied to the backend at `http://localhost:3001` (see `vite.config.js`). Start the backend from `../chatbot-backend` first.

## Scripts

- `npm run dev` — start the dev server
- `npm run build` — production build into `dist/`
- `npm run preview` — preview the production build
- `npm run lint` — run ESLint

## Environment (optional)

Copy `.env.example` to `.env` when you need to change the API target:

- `VITE_API_URL` — backend base URL for production builds (e.g. `https://your-api.onrender.com`). Leave empty in development.
- `VITE_PROXY_TARGET` — dev proxy target (default `http://localhost:3001`).

See the root `README.md` for full setup instructions.
