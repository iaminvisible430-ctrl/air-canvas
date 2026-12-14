import { NextResponse } from 'next/server';
export const runtime = 'nodejs';
export async function GET() {
  return NextResponse.json({ name: 'AirCanvas', status: 'ui-preview', mcp: 'disabled-until-oauth-pkce-and-storage-are-configured' }, { headers: { 'Cache-Control': 'no-store' } });
}
