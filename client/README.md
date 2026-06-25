# Webhook Manager — Client

The React frontend for the **Monday Webhook Manager**. It renders as a monday **board view** and lets account admins browse boards, subscribe to webhook event types, and view or delete existing webhooks. It talks to the Express + TypeScript backend in the repo root (`../src`).

For the full project (backend, deployment, OAuth/secrets setup), see the [root README](../README.md).

## Tech stack

- **React 18** + **Vite 6**
- **MUI** (`@mui/material`, `@mui/icons-material`) for the board/webhook tables and the subscribe dialog
- **monday-ui-react-core** (`vibe`) for toasts and error boxes
- **monday-sdk-js** for the session token, context, and location inside the monday iframe
- **axios** for backend calls

## How it works

- `src/main.jsx` — mounts the app.
- `src/App.jsx` — the auth gate. On load it:
  1. reads the monday `sessionToken` and `context`,
  2. POSTs to `/api/monday/oauth-flow` to check whether the user is authenticated,
  3. redirects to monday OAuth if not (`src/utility/oauthRedirect.jsx`),
  4. blocks non-admins, then renders the board manager.
- `src/components/boardManager/boardManager.jsx` — lists all boards (search + pagination). Expanding a row loads that board's webhooks into a table where they can be deleted. A toggle switches between "all webhooks" and "webhooks created by this app".
- `src/components/boardManager/addHooksDialog.jsx` — the "Subscribe to Webhooks" dialog. Lists every supported event type (some carry a `config` for column/group/status targeting) and creates them one at a time.
- `src/utility/axios.js` — shared axios instance that, on a `401 "Reauthentication required"`, kicks the user back through OAuth.
- `src/utility/ErrorDisplay.jsx` — shared error box + success/error toasts.

Every authenticated request sends the monday session token in the `authorization` header; the backend derives the account/user from it.

## Backend routes used

- `POST /api/monday/oauth-flow` — auth check on load
- `GET /live-url` — live URL used to build the OAuth redirect
- `GET /get-all-boards`
- `GET /get-all-webhooks-on-board/:boardId/:onlyThisApp`
- `POST /create-webhook`
- `DELETE /delete-webhook/:webhookId`

## Run the project

Install dependencies:

```bash
npm install
```

Start the Vite dev server (port **8301**):

```bash
npm run dev
```

Open [http://localhost:8301](http://localhost:8301) to view it in the browser.

During local dev, Vite proxies `/api`, `/live-url`, `/get-all-boards`, `/get-all-webhooks-on-board`, `/create-webhook`, `/delete-webhook`, and `/oauth` to the backend on `http://localhost:8080` (see `vite.config.js`), so run the backend (`npm run dev-server` from the repo root) alongside it.

> Note: most flows rely on the monday SDK context (session token, account slug, etc.), which only exists when the app runs inside monday. Running the client standalone is useful for UI work but can't fully complete the OAuth/board flows.

## Build

```bash
npm run build
```

Output goes to `client/build` (not the Vite default `dist`) because the Express server serves the client from there. The root `npm run deploy` script builds the client and pushes everything to monday code.
