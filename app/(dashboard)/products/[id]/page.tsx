import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { CopyPanel } from "@/components/workspace/CopyPanel";
import { AssetGallery } from "@/components/workspace/AssetGallery";
import { ActionSidebar } from "@/components/workspace/ActionSidebar";
import { StatusPill } from "@/components/ui/StatusPill";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getProduct(id: string) {
  try {
    return await db.product.findFirst({
      where: { id },
      include: {
        assets: { orderBy: { sortOrder: "asc" } },
        campaigns: { orderBy: { createdAt: "desc" } },
        _count: { select: { campaigns: true } },
      },
    });
  } catch {
    return null;
  }
}

async function getUserConnections(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      shopifyConnection: { select: { id: true } },
      metaConnection: { select: { id: true } },
    },
  });
  return {
    hasShopify: !!user?.shopifyConnection,
    hasMeta: !!user?.metaConnection,
  };
}

function extractDomain(url: string) {
  try { return new URL(url).hostname.replace("www.", ""); } catch { return url; }
}

export default async function ProductWorkspacePage({ params }: PageProps) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  const connections = await getUserConnections(product.userId).catch(() => ({
    hasShopify: false,
    hasMeta: false,
  }));

  return (
    <>
      <Navbar
        title=""
        actions={
          <div className="flex items-center gap-4">
            <StatusPill status={product.status} />
            <span className="text-body-sm text-text-secondary">
              {extractDomain(product.sourceUrl)}
            </span>
          </div>
        }
      />

      <div className="px-10 py-10">
        <div className="mb-10 pb-8 border-b border-border">
          <p className="section-label mb-2">Product Workspace</p>
          <h1 className="font-heading text-display-md font-700 text-text-primary leading-tight">
            {product.generatedTitle || product.rawTitle || "Processing..."}
          </h1>
          {product.rawPrice && (
            <p className="text-body-lg text-text-secondary mt-2">
              {product.rawCurrency || "USD"} {product.rawPrice.toFixed(2)} supplier price
              {product.rawRating && (
                <span className="ml-4">
                  {product.rawRating} stars ({product.rawReviews?.toLocaleString()} reviews)
                </span>
              )}
            </p>
          )}
        </div>

        <div className="grid grid-cols-[1fr_1fr_280px] gap-12 items-start">
          <div className="min-w-0">
            <div className="flex items-center gap-4 mb-8">
              <p className="section-label">Generated Copy</p>
              <div className="flex-1 divider" />
            </div>
            <CopyPanel
              productId={product.id}
              initialHeadline={product.generatedTitle}
              initialDescription={product.generatedDescription}
              initialBullets={product.bulletPoints}
            />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-4 mb-8">
              <p className="section-label">Media Assets</p>
              <div className="flex-1 divider" />
            </div>
            <AssetGallery
              productId={product.id}
              initialAssets={product.assets}
            />
          </div>

          <div className="border-l border-border pl-8">
            <ActionSidebar
              productId={product.id}
              productStatus={product.status}
              generatedTitle={product.generatedTitle}
              shopifyUrl={product.shopifyUrl}
              shopifyProductId={product.shopifyProductId}
              hasShopifyConnection={connections.hasShopify}
              hasMetaConnection={connections.hasMeta}
            />
          </div>
        </div>
      </div>
    </>
  );
}
