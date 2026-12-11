export const VENDOR_MCP_DOMAIN_TABS = [
  'orders',
  'customers',
  'promotions',
  'products',
  'campaigns',
  'reviews',
  'store',
] as const;

export type VendorMcpDomainTab = (typeof VENDOR_MCP_DOMAIN_TABS)[number];

export type VendorApiTab = 'keys' | 'mcp';

export const VENDOR_API_TAB_LABELS: Record<VendorApiTab, string> = {
  keys: 'API Keys',
  mcp: 'MCP',
};

export const VENDOR_MCP_DOMAIN_LABELS_TH: Record<VendorMcpDomainTab, string> = {
  orders: 'คำสั่งซื้อ',
  customers: 'ลูกค้า',
  promotions: 'โปรโมชัน',
  products: 'สินค้า',
  campaigns: 'แคมเปญ',
  reviews: 'รีวิว',
  store: 'ร้านค้า',
};

export type VendorMcpCatalogTool = {
  name: string;
  description: string;
};

export type VendorMcpCatalogDomain = {
  domain: VendorMcpDomainTab;
  description: string;
  tools: VendorMcpCatalogTool[];
};

export type VendorMcpCatalogResponse = {
  version: string;
  domains: VendorMcpCatalogDomain[];
};

export function parseVendorApiTab(value: string | null): VendorApiTab {
  if (value === 'mcp') {
    return 'mcp';
  }
  return 'keys';
}

export function vendorMcpUrl(apiBaseUrl: string, storeId: string): string {
  const base = apiBaseUrl.replace(/\/$/, '');
  return `${base}/mcp/vendor/${storeId}/`;
}

export function cursorMcpSnippet(mcpUrl: string): string {
  return JSON.stringify(
    {
      mcpServers: {
        'sopet-vendor': {
          url: mcpUrl,
          headers: {
            Authorization: 'Bearer <STORE_API_KEY>',
          },
        },
      },
    },
    null,
    2,
  );
}
