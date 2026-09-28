import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { exchangeMetaCode } from "@/lib/meta";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(new URL("/integrations?error=meta_failed", req.url));
  }

  try {
    const { accessToken, expiresAt } = await exchangeMetaCode(code);
    const user = await db.user.findUnique({ where: { email: session.user.email } });

    await db.metaConnection.upsert({
      where: { userId: user!.id },
      update: { accessToken, expiresAt },
      create: { userId: user!.id, accessToken, expiresAt },
    });

    return NextResponse.redirect(new URL("/integrations?success=meta", req.url));
  } catch (err) {
    console.error("Meta callback error:", err);
    return NextResponse.redirect(new URL("/integrations?error=meta_failed", req.url));
  }
}
