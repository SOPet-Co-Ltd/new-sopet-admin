import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildGraphqlSsrBypassHeaders,
  buildUpstreamRequestHeaders,
  DEFAULT_GRAPHQL_BFF_TIMEOUT_MS,
  forwardGraphql,
  getGraphqlBffTimeoutMs,
  GRAPHQL_SSR_BYPASS_HEADER,
  harvestAuthTokens,
  redactAuthTokens,
} from './bff-upstream';
import { assertSameOrigin } from './bff-csrf';

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
  vi.unstubAllEnvs();
});

describe('buildUpstreamRequestHeaders', () => {
  it('forwards x-request-id and stamps the visitor IP for audit logs', () => {
    const request = new Request('http://localhost:3001/graphql', {
      method: 'POST',
      headers: {
        'x-request-id': 'req-browser-1',
        'x-forwarded-for': '203.0.113.10',
      },
    });

    expect(buildUpstreamRequestHeaders(request)).toEqual({
      'x-request-id': 'req-browser-1',
      'x-sopet-client-ip': '203.0.113.10',
      'x-forwarded-for': '203.0.113.10',
    });
  });

  it('prefers x-vercel-forwarded-for over a Vercel egress hop in x-forwarded-for', () => {
    const request = new Request('http://localhost:3001/graphql', {
      method: 'POST',
      headers: {
        'x-forwarded-for': '3.82.112.93',
        'x-vercel-forwarded-for': '203.0.113.10',
      },
    });

    expect(buildUpstreamRequestHeaders(request)).toEqual({
      'x-request-id': expect.any(String),
      'x-sopet-client-ip': '203.0.113.10',
      'x-forwarded-for': '203.0.113.10',
    });
  });

  it('uses x-real-ip when x-forwarded-for is absent', () => {
    const request = new Request('http://localhost:3001/graphql', {
      method: 'POST',
      headers: {
        'x-real-ip': '198.51.100.7',
      },
    });

    expect(buildUpstreamRequestHeaders(request)).toEqual({
      'x-request-id': expect.any(String),
      'x-sopet-client-ip': '198.51.100.7',
      'x-forwarded-for': '198.51.100.7',
    });
  });

  it('generates x-request-id when the browser did not send one', () => {
    const request = new Request('http://localhost:3001/graphql', { method: 'POST' });
    const headers = buildUpstreamRequestHeaders(request);

    expect(headers['x-request-id']).toEqual(expect.any(String));
    expect(headers['x-request-id']?.length).toBeGreaterThan(0);
    expect(headers).not.toHaveProperty('x-forwarded-for');
    expect(headers).not.toHaveProperty('x-sopet-client-ip');
  });
});

describe('harvestAuthTokens', () => {
  it('harvests vendor login tokens', () => {
    expect(
      harvestAuthTokens({
        vendorLogin: {
          tokens: { accessToken: 'a', refreshToken: 'r' },
          user: { id: '1' },
        },
      }),
    ).toEqual({ accessToken: 'a', refreshToken: 'r' });
  });
});

describe('redactAuthTokens', () => {
  it('nulls JWT string fields', () => {
    expect(
      redactAuthTokens({
        vendorLogin: {
          tokens: { accessToken: 'a', refreshToken: 'r' },
        },
      }),
    ).toEqual({
      vendorLogin: {
        tokens: { accessToken: null, refreshToken: null },
      },
    });
  });
});

describe('assertSameOrigin', () => {
  it('allows localhost admin origin', () => {
    const request = new Request('http://localhost:3001/api/auth/logout', {
      method: 'POST',
      headers: { Origin: 'http://localhost:3001' },
    });
    expect(assertSameOrigin(request)).toBeNull();
  });

  it('rejects foreign origin', () => {
    const request = new Request('http://localhost:3001/api/auth/logout', {
      method: 'POST',
      headers: { Origin: 'https://evil.example' },
    });
    expect(assertSameOrigin(request)?.status).toBe(403);
  });

  it('allows localhost Origin on next start (NODE_ENV=production, same request URL)', () => {
    vi.stubEnv('NODE_ENV', 'production');
    delete process.env.NEXT_PUBLIC_ADMIN_URL;
    delete process.env.BFF_CSRF_ORIGINS;

    const request = new Request('http://localhost:3001/graphql', {
      method: 'POST',
      headers: { Origin: 'http://localhost:3001' },
    });
    expect(assertSameOrigin(request)).toBeNull();
  });

  it('rejects localhost Origin against a production host (SOPET-M-11)', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PUBLIC_ADMIN_URL', 'https://admin.sopet.org');
    delete process.env.BFF_CSRF_ORIGINS;

    const request = new Request('https://admin.sopet.org/graphql', {
      method: 'POST',
      headers: { Origin: 'http://localhost:3001' },
    });
    expect(assertSameOrigin(request)?.status).toBe(403);
  });
});

describe('forwardGraphql bypass secret and timeout', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('defaults timeout to 15000 ms and respects positive override', () => {
    expect(DEFAULT_GRAPHQL_BFF_TIMEOUT_MS).toBe(15_000);
    expect(getGraphqlBffTimeoutMs({ NODE_ENV: 'test' })).toBe(15_000);
    expect(getGraphqlBffTimeoutMs({ NODE_ENV: 'test', GRAPHQL_BFF_TIMEOUT_MS: '8000' })).toBe(8000);
    expect(getGraphqlBffTimeoutMs({ NODE_ENV: 'test', GRAPHQL_BFF_TIMEOUT_MS: '0' })).toBe(15_000);
  });

  it('builds bypass header only when secret is configured', () => {
    expect(buildGraphqlSsrBypassHeaders(null)).toEqual({});
    expect(buildGraphqlSsrBypassHeaders('shared-secret')).toEqual({
      [GRAPHQL_SSR_BYPASS_HEADER]: 'shared-secret',
    });
  });

  it('forwards bypass header and attaches AbortSignal timeout', async () => {
    vi.stubEnv('GRAPHQL_SSR_BYPASS_SECRET', 'admin-bypass-secret');
    const fetchMock = vi.fn<typeof fetch>(async () => new Response('{"data":{}}', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    await forwardGraphql('{"query":"{ __typename }"}');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const init = fetchMock.mock.calls[0]?.[1];
    const headers = init?.headers as Record<string, string>;
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    expect(headers[GRAPHQL_SSR_BYPASS_HEADER]).toBe('admin-bypass-secret');
    expect(headers).not.toHaveProperty('x-sopet-sig');
  });

  it('attaches HMAC signature headers when BFF_SIGNING_SECRET is configured', async () => {
    vi.stubEnv('BFF_SIGNING_SECRET', 'admin-hmac-secret');
    const fetchMock = vi.fn<typeof fetch>(async () => new Response('{"data":{}}', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    await forwardGraphql('{"query":"{ __typename }"}');

    const init = fetchMock.mock.calls[0]?.[1];
    const headers = init?.headers as Record<string, string>;
    expect(headers['x-sopet-ts']).toMatch(/^\d+$/);
    expect(headers['x-sopet-nonce']).toBeTruthy();
    expect(headers['x-sopet-sig']).toMatch(/^[0-9a-f]{64}$/);
  });
});
