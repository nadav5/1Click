import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { buildMetaAuthUrl } from "@/lib/meta";
import crypto from "crypto";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const state = crypto.randomBytes(16).toString("hex");
  const authUrl = buildMetaAuthUrl(state);

  return NextResponse.redirect(authUrl);
}
