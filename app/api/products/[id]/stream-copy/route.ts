import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { geminiModel, buildCopywriterPrompt, streamText } from "@/lib/ai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.email) {
    return new Response("Unauthorized", { status: 401 });
  }

  const product = await db.product.findFirst({
    where: { id: id },
  });

  if (!product || !product.rawTitle) {
    return new Response("Product not ready for copy generation", { status: 400 });
  }

  // If copy already exists, stream the cached version
  if (product.generatedTitle && product.generatedDescription) {
    const cached = JSON.stringify({
      headline: product.generatedTitle,
      description: product.generatedDescription,
      bullets: product.bulletPoints,
    });
    return new Response(
      new ReadableStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: "cached", content: cached })}\n\n`));
          controller.enqueue(new TextEncoder().encode("data: [DONE]\n\n"));
          controller.close();
        },
      }),
      { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" } }
    );
  }

  // Update status
  await db.product.update({
    where: { id: id },
    data: { status: "COPY_PROCESSING" },
  });

  const prompt = buildCopywriterPrompt({
    rawTitle: product.rawTitle || "",
    rawDescription: product.rawDescription || "",
    rawPrice: product.rawPrice ?? undefined,
    rawCurrency: product.rawCurrency ?? undefined,
    rawRating: product.rawRating ?? undefined,
    rawReviews: product.rawReviews ?? undefined,
  });

  let fullContent = "";

  const stream = new ReadableStream({
    async start(controller) {
      try {
        // ---------------------------------------------------------------
        // Using Google Gemini (free tier) - @ai-sdk/google + Vercel AI SDK
        // ---------------------------------------------------------------
        const result = streamText({
          model: geminiModel,
          prompt,
          temperature: 0.7,
        });

        for await (const delta of (await result).textStream) {
          if (delta) {
            fullContent += delta;
            const event = `data: ${JSON.stringify({ type: "token", content: delta })}\n\n`;
            controller.enqueue(new TextEncoder().encode(event));
          }
        }

        // Stream finished - parse and save result
        try {
          // Strip potential markdown fences from Gemini response
          const cleaned = fullContent
            .replace(/^```json\s*/i, '')
            .replace(/^```\s*/i, '')
            .replace(/```\s*$/i, '')
            .trim();

          const parsed = JSON.parse(cleaned);
          await db.product.update({
            where: { id: id },
            data: {
              generatedTitle: parsed.headline,
              generatedDescription: parsed.description,
              bulletPoints: parsed.bullets || [],
              status: "MEDIA_PROCESSING",
              generatedAt: new Date(),
            },
          });

          // Enqueue media generation jobs
          const { mediaQueue } = await import("@/lib/queue");
          const firstImage = await db.productAsset.findFirst({
            where: { productId: id, type: "ORIGINAL", status: "READY" },
            orderBy: { sortOrder: "asc" },
          });

          if (firstImage) {
            // Enqueue cleaned image job
            const cleanedAsset = await db.productAsset.create({
              data: {
                productId: id,
                type: "CLEANED",
                status: "PENDING",
                prompt: "Product isolated on pure white background, no watermarks",
                sortOrder: 100,
              },
            });

            await mediaQueue.add("media-clean", {
              productId: id,
              assetId: cleanedAsset.id,
              type: "CLEANED",
              sourceImageUrl: firstImage.url,
            });

            // Enqueue 2 lifestyle image jobs
            const lifestylePrompts = [
              `${parsed.headline} placed on a luxury oak desk with soft morning window light, editorial product photography`,
              `${parsed.headline} held in hand, person in minimal linen clothing, clean neutral background, lifestyle shot`,
            ];

            for (let i = 0; i < lifestylePrompts.length; i++) {
              const asset = await db.productAsset.create({
                data: {
                  productId: id,
                  type: "LIFESTYLE",
                  status: "PENDING",
                  prompt: lifestylePrompts[i],
                  sortOrder: 200 + i,
                },
              });

              await mediaQueue.add("media-lifestyle", {
                productId: id,
                assetId: asset.id,
                type: "LIFESTYLE",
                sourceImageUrl: firstImage.url,
                prompt: lifestylePrompts[i],
              });
            }

            // Enqueue video job
            const videoAsset = await db.productAsset.create({
              data: {
                productId: id,
                type: "VIDEO",
                status: "PENDING",
                prompt: "Dynamic product showcase reel, 15 seconds, social media format",
                sortOrder: 300,
              },
            });

            await mediaQueue.add("media-video", {
              productId: id,
              assetId: videoAsset.id,
              type: "VIDEO",
              sourceImageUrl: firstImage.url,
            });
          }
        } catch (e) {
          console.error("Failed to parse/save generated copy:", e);
        }

        controller.enqueue(new TextEncoder().encode("data: [DONE]\n\n"));
        controller.close();
      } catch (err) {
        const error = err instanceof Error ? err.message : "Stream failed";
        controller.enqueue(
          new TextEncoder().encode(`data: ${JSON.stringify({ type: "error", content: error })}\n\n`)
        );
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}