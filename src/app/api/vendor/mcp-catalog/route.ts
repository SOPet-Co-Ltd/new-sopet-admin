import { NextResponse } from 'next/server';
import { getApiBaseUrl } from '@/lib/config';
import type { VendorMcpCatalogResponse } from '@/lib/vendor/vendor-mcp';

export async function GET(): Promise<NextResponse> {
  const apiBase = getApiBaseUrl();
  let response: Response;
  try {
    response = await fetch(`${apiBase}/mcp/vendor/catalog`, {
      next: { revalidate: 300 },
    });
  } catch {
    return NextResponse.json(
      { code: 'MCP_CATALOG_UNAVAILABLE', message: 'Could not reach MCP catalog' },
      { status: 502 },
    );
  }

  if (!response.ok) {
    return NextResponse.json(
      { code: 'MCP_CATALOG_ERROR', message: 'MCP catalog request failed' },
      { status: response.status },
    );
  }

  const body = (await response.json()) as VendorMcpCatalogResponse;
  return NextResponse.json(body);
}
