# AirCanvas
AI-native creative workspace with a human-operated canvas and a remote MCP interface.

## Implemented
- Next.js App Router workspace with responsive navigation and Motion transitions.
- Fabric.js visual editor: insert rectangles, circles, text and images; select/move/resize/rotate; layers; fill; zoom; undo/redo; PNG/SVG export.
- Firebase Authentication email/password flow and secure server session cookies.
- Firebase Admin / Firestore project CRUD with per-user ownership checks.
- MCP Streamable HTTP endpoint at `/mcp`, stateless JSON-RPC, authenticated tool execution.
- OAuth 2.1 authorization-code flow with PKCE S256, public client registration, consent, 15-minute bearer tokens and revocation.
- MCP tools: create/list/get project, add/update/delete element, inspect design.
- Read-only project sharing and public preview endpoints.

## Configure Firebase
The Cortex Firebase provider is connected, but AirCanvas needs its own Firebase project settings in Vercel:
- Server-only: `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
- Public Firebase web config: `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`
- Already provisioned in Vercel through Cortex Vault: `MCP_JWT_SECRET`, `MCP_ALLOWED_ORIGINS`

Enable Email/Password in Firebase Authentication and create Firestore. The Admin SDK is server-only.

## Firestore collections
`users/{uid}/projects/{projectId}`, `oauthClients/{clientId}`, `oauthRequests/{requestId}`, `oauthCodes/{sha256(code)}`, `oauthAccessTokens/{jti}`, `projectShares/{shareId}`.

Deploy `firestore.rules` with Firebase CLI. Client-side direct Firestore access is denied; server handlers use Firebase Admin and enforce ownership.

## MCP
Endpoint: `https://<deployment-host>/mcp` (Streamable HTTP, JSON-RPC POST).
OAuth endpoints: `/register`, `/authorize`, `/token`, `/revoke`.
Discovery: `/.well-known/oauth-authorization-server`, `/.well-known/oauth-protected-resource`.
Tools: `create_project`, `list_projects`, `get_project`, `add_element`, `update_element`, `delete_element`, `inspect_design`.

## Local development
`npm install`, `npm run dev`, `npm run typecheck`, `npm run build`, `npm test`.

## Production gates
Add Firebase environment values in Vercel, deploy Firestore rules, and run real fresh-client OAuth/PKCE, code replay, token revocation, project-isolation, persistence and share-revocation tests. Managed cloud assets, PDF export, full version history, collaboration and refresh-token rotation remain future modules.
