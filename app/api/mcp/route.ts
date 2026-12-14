import { NextResponse } from 'next/server';

// Fail closed until OAuth 2.1 + PKCE S256 token verification and the durable
// project document adapter are configured. This prevents an unauthenticated
// or misleading MCP endpoint from being exposed during the UI bootstrap.
export const runtime = 'nodejs';
export async function GET() {
  return NextResponse.json({ error: 'MCP_AUTH_NOT_CONFIGURED', message: 'AirCanvas MCP is not enabled yet. Configure OAuth 2.1 + PKCE and persistent project storage before connecting a client.' }, { status: 503 });
}
export async function POST() {
  return NextResponse.json({ error: 'MCP_AUTH_NOT_CONFIGURED', message: 'AirCanvas MCP is not enabled yet. Configure OAuth 2.1 + PKCE and persistent project storage before connecting a client.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
}
export async function DELETE() {
  return new NextResponse(null, { status: 405, headers: { Allow: 'GET, POST' } });
}
