# AirCanvas

AI-native creative workspace: a premium visual editor paired with a remote MCP server.

## Product architecture
- Next.js App Router application
- Shared design document model for editor and MCP operations
- Remote MCP over Streamable HTTP at `/api/mcp` (planned canonical `/mcp` rewrite)
- OAuth 2.1 authorization with PKCE S256 (required before production enablement)
- Firebase-backed identity, project ownership and durable authorization state
- GitHub `main` is the source of truth; Vercel Git integration deploys pushes automatically

## Local development
```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and configure Firebase and OAuth signing secrets before enabling authentication or MCP writes.

## Security release gates
- Never ship a tokenless MCP endpoint.
- Authorization codes must be single-use and PKCE S256 must be verified.
- Validate redirect URIs exactly; validate `state`, issuer, audience and scopes.
- Store projects and authorization state durably; do not use process memory as storage.
- Keep all Firebase service credentials server-side.
- Do not enable production MCP until fresh-client OAuth, code replay, token revocation and project isolation tests pass.

The current UI is an initial interactive studio shell. Persistent cloud projects, real OAuth consent, and the production MCP tool runtime are follow-on implementation work and must not be represented as active until configured and tested.
