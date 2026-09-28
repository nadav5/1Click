import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createMetaCampaign } from "@/lib/meta";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await db.user.findUnique({
    where: { email: session.user.email },
    include: { metaConnection: true },
  });

  if (!user?.metaConnection) {
    return NextResponse.json({ error: "Meta Ads not connected" }, { status: 400 });
  }

  const body = await req.json();
  const { name, budget, duration, audience, adFormat, assetId, websiteUrl, pageId } = body;

  const product = await db.product.findFirst({
    where: { id: id },
    include: { assets: { where: { id: assetId || undefined, status: "READY" } } },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  // Create campaign record in LAUNCHING state
  const campaign = await db.campaign.create({
    data: {
      productId: id,
      userId: user.id,
      metaAccountId: user.metaConnection.adAccountId || undefined,
      status: "LAUNCHING",
      name: name || `${product.generatedTitle} Campaign`,
      budget: budget || 10,
      duration: duration || 7,
      audience: audience || {},
      adFormat: adFormat || "SINGLE_IMAGE",
    },
  });

  try {
    const selectedAsset = product.assets[0];
    const result = await createMetaCampaign({
      name: campaign.name,
      adAccountId: user.metaConnection.adAccountId || "mock_account",
      accessToken: user.metaConnection.accessToken,
      budget: (budget || 10) * 100, // Convert to cents
      duration: duration || 7,
      audience: audience || { countries: ["US"] },
      adFormat: adFormat || "SINGLE_IMAGE",
      imageUrl: selectedAsset?.url || undefined,
      headline: product.generatedTitle || "",
      description: (product.generatedDescription || "").substring(0, 255),
      pageId: pageId || "mock_page",
      websiteUrl: websiteUrl || product.shopifyUrl || "https://yourstore.com",
    });

    await db.campaign.update({
      where: { id: campaign.id },
      data: {
        status: "LIVE",
        metaCampaignId: result.campaignId,
        metaAdSetId: result.adSetId,
        creativeIds: [result.adId],
        launchedAt: new Date(),
      },
    });

    return NextResponse.json({ data: { localCampaignId: campaign.id, ...result } });
  } catch (err) {
    await db.campaign.update({ where: { id: campaign.id }, data: { status: "FAILED" } });
    const error = err instanceof Error ? err.message : "Campaign launch failed";
    return NextResponse.json({ error }, { status: 500 });
  }
}
