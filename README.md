# POS Operations frontend

React, TypeScript, Vite and Tailwind frontend. The current page reports backend liveness; business workflows remain gated until their reference rules are verified.

## Development

1. Copy `.env.example` to `.env` if the backend uses a different URL.
2. Install dependencies with `npm install`.
3. Start the backend, then run `npm run dev`.
4. Run `npm run build`, `npm run lint` and `npm test` for validation.

The API URL is configured with `VITE_API_BASE_URL`. The frontend currently calls `GET /api/v1/health`.
