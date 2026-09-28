import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { publishToShopify } from "@/lib/shopify";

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
    include: { shopifyConnection: true },
  });

  if (!user?.shopifyConnection) {
    return NextResponse.json({ error: "Shopify not connected" }, { status: 400 });
  }

  const product = await db.product.findFirst({
    where: { id: id },
    include: { assets: { where: { status: "READY" }, orderBy: { sortOrder: "asc" } } },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  if (!product.generatedTitle) {
    return NextResponse.json({ error: "Product copy not generated yet" }, { status: 400 });
  }

  await db.product.update({ where: { id: id }, data: { status: "PUBLISHING" } });

  try {
    const images = product.assets
      .filter((a) => a.type !== "VIDEO" && a.url)
      .map((a) => ({ src: a.url! }));

    const description = [
      `<p>${product.generatedDescription?.replace(/\n/g, "</p><p>")}</p>`,
      "<ul>",
      ...(product.bulletPoints || []).map((b) => `<li>${b}</li>`),
      "</ul>",
    ].join("");

    const shopifyProduct = await publishToShopify(
      user.shopifyConnection.shopDomain,
      user.shopifyConnection.accessToken,
      {
        title: product.generatedTitle,
        body_html: description,
        images,
        variants: [
          {
            price: String(product.rawPrice || 29.99),
            inventory_management: "shopify",
            inventory_quantity: 100,
          },
        ],
        status: "active",
      }
    );

    await db.product.update({
      where: { id: id },
      data: {
        status: "PUBLISHED",
        shopifyProductId: String(shopifyProduct.id),
        shopifyUrl: `https://${user.shopifyConnection.shopDomain}/products/${shopifyProduct.handle}`,
        publishedAt: new Date(),
      },
    });

    return NextResponse.json({ data: shopifyProduct });
  } catch (err) {
    await db.product.update({ where: { id: id }, data: { status: "READY" } });
    const error = err instanceof Error ? err.message : "Publish failed";
    return NextResponse.json({ error }, { status: 500 });
  }
}
