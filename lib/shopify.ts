// Shopify API helper -- per-user OAuth connection

export interface ShopifyProductPayload {
  title: string;
  body_html: string;
  images: Array<{ src: string }>;
  variants: Array<{
    price: string;
    inventory_management: string;
    inventory_quantity: number;
  }>;
  status: 'active' | 'draft';
}

export async function publishToShopify(
  shopDomain: string,
  accessToken: string,
  payload: ShopifyProductPayload
): Promise<{ id: number; handle: string; admin_graphql_api_id: string }> {
  const url = `https://${shopDomain}/admin/api/2024-01/products.json`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token': accessToken,
    },
    body: JSON.stringify({ product: payload }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Shopify API error: ${response.status} -- ${error}`);
  }

  const data = await response.json();
  return data.product;
}

export function buildShopifyAuthUrl(shop: string, state: string): string {
  const apiKey = process.env.SHOPIFY_API_KEY!;
  const scopes = process.env.SHOPIFY_SCOPES || 'write_products,write_inventory';
  const redirectUri = `https://${process.env.SHOPIFY_HOST_NAME}/api/integrations/shopify/callback`;
  const params = new URLSearchParams({
    client_id: apiKey, scope: scopes, redirect_uri: redirectUri, state,
  });
  return `https://${shop}/admin/oauth/authorize?${params}`;
}

export async function exchangeShopifyCode(
  shop: string,
  code: string
): Promise<string> {
  const response = await fetch(`https://${shop}/admin/oauth/access_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.SHOPIFY_API_KEY,
      client_secret: process.env.SHOPIFY_API_SECRET,
      code,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to exchange Shopify OAuth code');
  }

  const data = await response.json();
  return data.access_token;
}
