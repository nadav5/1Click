import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { StatusPill } from "@/components/ui/StatusPill";
import Link from "next/link";

async function getAllProducts() {
  try {
    return await db.product.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        assets: {
          where: { type: "ORIGINAL", status: "READY" },
          orderBy: { sortOrder: "asc" },
          take: 1,
        },
        _count: { select: { campaigns: true } },
      },
    });
  } catch {
    return [];
  }
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

function extractDomain(url: string) {
  try { return new URL(url).hostname.replace("www.", ""); } catch { return url; }
}

export default async function ProductsPage() {
  const products = await getAllProducts();

  return (
    <>
      <Navbar
        title="Products"
        actions={
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-accent text-surface px-4 py-2 text-body-sm font-medium hover:bg-accent-hover transition-colors rounded-sm"
          >
            + New Product
          </Link>
        }
      />

      <div className="px-12 py-10">
        {products.length === 0 ? (
          <div className="py-24 text-center">
            <p className="font-heading text-heading-md text-text-secondary mb-4">
              No products yet
            </p>
            <p className="text-body-md text-text-secondary mb-8">
              Paste your first supplier link to get started.
            </p>
            <Link
              href="/"
              className="text-body-md text-accent hover:underline"
            >
              Add your first product &rarr;
            </Link>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-8">
              <p className="text-body-sm text-text-secondary">
                {products.length} product{products.length !== 1 ? "s" : ""}
              </p>
            </div>

            {/* Table Header */}
            <div className="grid grid-cols-[60px_2fr_1.5fr_1fr_80px_100px] gap-4 pb-3 border-b border-border">
              <div />
              <p className="section-label">Product</p>
              <p className="section-label">Source</p>
              <p className="section-label">Status</p>
              <p className="section-label">Campaigns</p>
              <p className="section-label">Created</p>
            </div>

            {/* Table Rows */}
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.id}`}
                className="grid grid-cols-[60px_2fr_1.5fr_1fr_80px_100px] gap-4 py-4 border-b border-border hover:bg-surface transition-colors group items-center"
              >
                {/* Thumbnail */}
                <div className="w-10 h-10 overflow-hidden border border-border bg-background flex-shrink-0">
                  {product.assets[0]?.url ? (
                    <img
                      src={product.assets[0].url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-border" />
                  )}
                </div>

                {/* Title */}
                <div className="min-w-0">
                  <p className="text-body-md font-medium text-text-primary truncate group-hover:text-accent transition-colors">
                    {product.generatedTitle || product.rawTitle || "Processing..."}
                  </p>
                  {product.rawPrice && (
                    <p className="text-body-sm text-text-secondary">
                      {product.rawCurrency} {product.rawPrice.toFixed(2)}
                    </p>
                  )}
                </div>

                {/* Domain */}
                <p className="text-body-sm text-text-secondary truncate">
                  {extractDomain(product.sourceUrl)}
                </p>

                {/* Status */}
                <StatusPill status={product.status} />

                {/* Campaigns count */}
                <p className="text-body-sm text-text-secondary">
                  {product._count.campaigns}
                </p>

                {/* Date */}
                <p className="text-body-sm text-text-secondary">
                  {formatDate(product.createdAt)}
                </p>
              </Link>
            ))}
          </>
        )}
      </div>
    </>
  );
}
