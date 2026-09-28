import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { mediaQueue } from "@/lib/queue";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { assetId } = body;

  const asset = await db.productAsset.findFirst({
    where: { id: assetId, productId: id },
    include: { product: { include: { assets: { where: { type: "ORIGINAL", status: "READY" } } } } },
  });

  if (!asset) {
    return NextResponse.json({ error: "Asset not found" }, { status: 404 });
  }

  // Reset asset status
  await db.productAsset.update({
    where: { id: assetId },
    data: { status: "PENDING", url: null, thumbnailUrl: null },
  });

  const sourceImage = asset.product.assets[0];

  await mediaQueue.add("media-regenerate", {
    productId: id,
    assetId,
    type: asset.type as "CLEANED" | "LIFESTYLE" | "VIDEO",
    sourceImageUrl: sourceImage?.url || undefined,
    prompt: asset.prompt || undefined,
  });

  return NextResponse.json({ data: { assetId, status: "PENDING" } });
}
