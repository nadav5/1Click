import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { scraperQueue } from "@/lib/queue";
import { z } from "zod";

const createSchema = z.object({
  url: z.string().url("Must be a valid URL"),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await db.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const products = await db.product.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { assets: { take: 1, where: { type: "ORIGINAL" }, orderBy: { sortOrder: "asc" } } },
  });

  return NextResponse.json({ data: products });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
  }

  const user = await db.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const product = await db.product.create({
    data: {
      userId: user.id,
      sourceUrl: parsed.data.url,
      status: "SCRAPING",
    },
  });

  // Log the job
  await db.jobLog.create({
    data: {
      productId: product.id,
      jobType: "SCRAPE",
      status: "QUEUED",
    },
  });

  // Enqueue scraping job
  await scraperQueue.add("scrape", {
    productId: product.id,
    url: parsed.data.url,
    userId: user.id,
  }, {
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
  });

  return NextResponse.json({ data: { productId: product.id, status: product.status } }, { status: 201 });
}
