// Meta Marketing API helper
// Documentation: https://developers.facebook.com/docs/marketing-api

const META_API_VERSION = 'v20.0';
const META_BASE_URL = `https://graph.facebook.com/${META_API_VERSION}`;

export interface MetaCampaignConfig {
  name: string;
  adAccountId: string;
  accessToken: string;
  budget: number;
  duration: number;
  audience: {
    interests?: Array<{ id: string; name: string }>;
    ageMin?: number;
    ageMax?: number;
    genders?: number[];
    countries?: string[];
  };
  adFormat: 'SINGLE_IMAGE' | 'CAROUSEL' | 'VIDEO';
  imageUrl?: string;
  videoUrl?: string;
  headline: string;
  description: string;
  pageId: string;
  websiteUrl: string;
}

export interface MetaCampaignResult {
  campaignId: string;
  adSetId: string;
  adId: string;
}

// MOCK -- replace with real Meta API calls when provider is chosen
export async function createMetaCampaign(
  config: MetaCampaignConfig
): Promise<MetaCampaignResult> {
  console.log('[Meta API] Creating campaign (mock):', config.name);
  await new Promise((r) => setTimeout(r, 2000));
  return {
    campaignId: `mock_campaign_${Date.now()}`,
    adSetId: `mock_adset_${Date.now()}`,
    adId: `mock_ad_${Date.now()}`,
  };
}

export function buildMetaAuthUrl(state: string): string {
  const appId = process.env.META_APP_ID!;
  const redirectUri = process.env.META_REDIRECT_URI!;
  const scopes = 'ads_management,ads_read,business_management';
  const params = new URLSearchParams({
    client_id: appId,
    redirect_uri: redirectUri,
    scope: scopes,
    state,
    response_type: 'code',
  });
  return `https://www.facebook.com/dialog/oauth?${params.toString()}`;
}

export async function exchangeMetaCode(code: string): Promise<{
  accessToken: string;
  expiresAt: Date | null;
}> {
  const appId = process.env.META_APP_ID!;
  const appSecret = process.env.META_APP_SECRET!;
  const redirectUri = process.env.META_REDIRECT_URI!;
  const params = new URLSearchParams({
    client_id: appId, redirect_uri: redirectUri,
    client_secret: appSecret, code,
  });
  const url = `https://graph.facebook.com/v20.0/oauth/access_token?${params}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to exchange Meta OAuth code');
  const data = await response.json();
  const expiresAt = data.expires_in
    ? new Date(Date.now() + data.expires_in * 1000)
    : null;
  return { accessToken: data.access_token, expiresAt };
}
