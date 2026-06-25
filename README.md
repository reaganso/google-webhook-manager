# Monday Webhook Manager

A fullstack TypeScript app for [monday.com](https://monday.com) that lets account admins manage board webhooks from a UI. Browse every board on the account, subscribe to any of monday's webhook event types, and inspect or delete existing webhooks. The backend exposes a delivery endpoint for each event type and logs every incoming payload, so it doubles as a working reference for handling monday webhooks.

It is built to deploy to **monday code** and authenticates users via **OAuth**.

## What it does

- **OAuth onboarding** – on first load, the app walks the user through monday OAuth and stores their access token in monday's `SecureStorage` (keyed per user).
- **Board manager (admins only)** – lists all boards on the account with search and pagination. Non-admins are blocked from the UI.
- **Webhook management** – per board, view the webhooks that exist, subscribe to new ones (21 event types, including those that need a `config` like specific column/group/status targeting), and delete them.
- **Webhook receiver** – each event type has its own `POST` route that verifies the monday signing secret, answers the monday challenge handshake, and logs the full payload.

## Architecture

```
client/                 React + Vite + MUI frontend (board view rendered inside monday)
  src/App.jsx           Auth gate: checks OAuth + admin, then renders BoardManager
  src/components/boardManager/
                        Board list, webhook table, and the "subscribe" dialog
src/                    Express + TypeScript backend
  app.ts                Server entry: CORS, rate limiting, static client, routes
  routes/               OAuth callback, board/webhook APIs, webhook receiver routes
  controllers/          Request handlers (boards/webhooks API + incoming webhook receiver)
  services/monday-service.ts
                        monday GraphQL calls (boards, webhooks)
  services/forwarding-service.ts
                        Forwards incoming webhook payloads to the outside system
  middlewares/          clientAuth, webhook signature auth, challenge handshake
  utils/                Secure storage, secrets, env manager, GraphQL client, logging
  constants/constants.ts
                        Maps each webhook event type to its delivery path
```

### Authentication model

There are two distinct auth paths, and it matters which one a route uses:

- **`clientAuth`** – for requests coming from the frontend. It verifies the monday session token with `CLIENT_SECRET` and pulls `accountId`, `userId`, and `slug` from the token. The user's OAuth token is then read from secure storage. Use this for any board/webhook management API.
- **`authenticationMiddleware`** – for incoming monday webhooks. It verifies the `MONDAY_SIGNING_SECRET` and reads `accountId`/`userId` from the verified token.

> Always derive `accountId`, `userId`, etc. from the verified token. Never accept them as raw request parameters that bypass auth middleware — that is a security hole.

## Prerequisites

- Node.js (18+ recommended)
- A monday.com account where you can create an app
- The monday apps CLI (`@mondaycom/apps-cli`, installed as a dependency and used via `mapps`)

## Monday CLI

To start using the CLI, you must first install it using the following command:

```bash
npm install -g @mondaycom/apps-cli
```

After installing the CLI, use the `mapps init` command to add your API token taken from the developers tab:

```bash
mapps init -t <SECRET_TOKEN>
```

## Configuration

After deploying once (see below), add these in the monday **Code** tab.

**Environment variables**

| Variable             | Description                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------- |
| `CLIENT_ID`          | Your app's OAuth client ID                                                                  |
| `ENVIRONMENT`        | Environment label (e.g. `production`)                                                       |
| `LIVE_URL`           | The live URL monday assigns after the first deploy (see step 3)                             |
| `EXTERNAL_SYSTEM_URL`| Base URL of the outside system that webhook payloads are forwarded to (see Webhook events). If unset, payloads are only logged and not forwarded. |

**Secrets**

| Secret                   | Description                                  |
| ------------------------ | -------------------------------------------- |
| `CLIENT_SECRET`          | Your app's OAuth client secret               |
| `MONDAY_SIGNING_SECRET`  | Used to verify incoming webhook signatures   |

**OAuth URLs** (set in your app's OAuth settings)

- OAuth URL: your `LIVE_URL`, e.g. `https://live1-service-25917229-c13e3373.us.monday.app`
- Redirect URL: `LIVE_URL` + `/oauth/callback`

## Installation

```bash
# Clone the repo, then from the project root:
npm install

# Install frontend dependencies:
cd client && npm install && cd ..
```

## Deployment

monday assigns the `LIVE_URL` only after the app has been deployed, so the first deploy is a bit of a bootstrap:

1. **Deploy from the project root** (builds the client and pushes to monday code):

   ```bash
   npm run deploy
   ```

   The first run takes ~10–20 minutes.

2. **Add config** – in the monday **Code** tab, add the environment variables and secrets listed above.

3. **Get the live URL** – promote the app to **live** once. After a minute the live URL appears; set it as `LIVE_URL` and fill in your OAuth URL / redirect URL.

4. **Add the frontend feature** – create a new version of the app, go to **Features → add a Board View** using the "nothing" template, rename it, click **Add build**, and set the route to `/view`. Save.

5. **Redeploy**:

   ```bash
   npm run deploy
   ```

   This run takes ~5–10 minutes. Promote to live.

6. **Install** – under **Manage → Install app**, install it, then add the board view to a board to test.

## Local development

```bash
# Run the backend with live reload + a monday tunnel
npm run dev-server

# Or run the frontend dev server on its own
npm run client
```

Useful scripts:

| Script               | What it does                                              |
| -------------------- | --------------------------------------------------------- |
| `npm start`          | Run the compiled server (`dist/app.js`)                   |
| `npm run build`      | Compile TypeScript                                        |
| `npm run client:build` | Build the React client                                  |
| `npm run expose`     | Create a monday tunnel to port 8080                       |
| `npm run stop`       | Free ports 8080/4049/4040                                 |
| `npm run deploy`     | Build the client and push to monday code                  |

> A `delete-oauth-token` endpoint is exposed only when `NODE_ENV=development`, for clearing a user's stored token while testing. Don't ship it enabled.

## Webhook events

The app can subscribe a board to any of the following events. Each is delivered to its own backend route (see `src/constants/constants.ts`) and logged. Events marked _config_ require additional targeting (column, group, or status value), which is set in the subscribe dialog.

`change_name`, `create_item`, `item_archived`, `item_deleted`, `item_moved_to_any_group`, `item_moved_to_specific_group` _(config)_, `item_restored`, `create_subitem`, `change_subitem_name`, `move_subitem`, `subitem_archived`, `subitem_deleted`, `create_column`, `create_update`, `edit_update`, `delete_update`, `create_subitem_update`, `change_column_value`, `change_status_column_value` _(config)_, `change_subitem_column_value`, `change_specific_column_value` _(config)_

### Forwarding to an outside system

Each receiver logs the payload, acknowledges monday immediately, then forwards the raw payload to an outside system. The destination is built as `<EXTERNAL_SYSTEM_URL><event path>` — i.e. the outside system is expected to expose the same per-event paths this app uses (see `src/constants/constants.ts`), so a `create_item` event is POSTed to `<EXTERNAL_SYSTEM_URL>/create-item`. Forwarding is fire-and-forget after the monday ack, so a slow or failing external system never causes monday to retry or disable the webhook. If `EXTERNAL_SYSTEM_URL` is unset, payloads are only logged.

To change where/how payloads are delivered (transform the body, route specific events elsewhere, etc.), edit `forwardToExternalSystem` in `src/services/forwarding-service.ts`. The Express handler that receives each webhook lives in `src/controllers/webhook-controller.ts`.

> **TODO — auth discovery:** We don't yet know how the outside system authenticates incoming requests (e.g. bearer token, API key header, HMAC signature, mTLS). Forwarded requests currently send **no auth**. Once the external system's auth scheme is confirmed, add the appropriate credentials/headers in `forwardToExternalSystem` and document any new secret/env var here.

## Notes

- OAuth tokens live in monday's `SecureStorage`, keyed per user (`<userId>-token`). The dev-only `delete-oauth-token` endpoint is the built-in way to clear one while testing.
- A common cause of deploy/runtime failures is an out-of-date `mapps` CLI — update it if things break unexpectedly.
