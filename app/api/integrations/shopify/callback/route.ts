import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { exchangeShopifyCode } from "@/lib/shopify";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const shop = searchParams.get("shop");

  if (!code || !shop) {
    return NextResponse.redirect(new URL("/integrations?error=shopify_failed", req.url));
  }

  try {
    const accessToken = await exchangeShopifyCode(shop, code);
    const user = await db.user.findUnique({ where: { email: session.user.email } });

    await db.shopifyConnection.upsert({
      where: { userId: user!.id },
      update: { shopDomain: shop, accessToken },
      create: { userId: user!.id, shopDomain: shop, accessToken },
    });

    return NextResponse.redirect(new URL("/integrations?success=shopify", req.url));
  } catch (err) {
    console.error("Shopify callback error:", err);
    return NextResponse.redirect(new URL("/integrations?error=shopify_failed", req.url));
  }
}
