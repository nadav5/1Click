import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const product = await db.product.findFirst({
    where: { id: id },
    include: {
      assets: { orderBy: { sortOrder: "asc" } },
      campaigns: { orderBy: { createdAt: "desc" } },
      jobLogs: { orderBy: { createdAt: "desc" }, take: 10 },
    },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ data: product });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { generatedTitle, generatedDescription, bulletPoints } = body;

  const product = await db.product.update({
    where: { id: id },
    data: {
      ...(generatedTitle && { generatedTitle }),
      ...(generatedDescription && { generatedDescription }),
      ...(bulletPoints && { bulletPoints }),
    },
  });

  return NextResponse.json({ data: product });
}
