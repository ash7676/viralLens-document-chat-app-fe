# ViralLens Frontend

The ViralLens web client is a Next.js App Router application that provides account access, PDF uploads, and document-grounded Q&A.

## Run locally

Start the Express backend from the repository root first. It listens on port `3000`.

Then configure and run the frontend:

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3001](http://localhost:3001). The frontend proxies API requests through Next.js to the backend, so the browser uses the same origin for API calls and the authentication cookie.

`BACKEND_API_URL` sets the backend base URL and defaults to `http://localhost:3000`.

## Scripts

- `npm run dev` — start the development server on port `3001`
- `npm run build` — create a production build
- `npm start` — serve the production build on port `3001`
- `npm run lint` — run ESLint

Uploaded document IDs and titles are remembered in local storage per user because the backend does not yet expose a document-list endpoint. Processing status is refreshed from the backend and polled after upload. Chat history remains in the current page session.
