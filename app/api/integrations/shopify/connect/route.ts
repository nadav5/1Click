import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { buildShopifyAuthUrl } from "@/lib/shopify";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { shop } = body;

  if (!shop) {
    return NextResponse.json({ error: "Shop domain required" }, { status: 400 });
  }

  const shopDomain = shop.endsWith(".myshopify.com") ? shop : `${shop}.myshopify.com`;
  const state = crypto.randomBytes(16).toString("hex");
  const authUrl = buildShopifyAuthUrl(shopDomain, state);

  return NextResponse.json({ data: { authUrl, state } });
}
