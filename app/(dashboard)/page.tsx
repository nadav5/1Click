import { Navbar } from "@/components/layout/Navbar";
import { UrlInput } from "@/components/scraper/UrlInput";
import { db } from "@/lib/db";
import { StatusPill } from "@/components/ui/StatusPill";
import Link from "next/link";

async function getRecentProducts() {
  try {
    // In production, filter by session user ID
    return await db.product.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        assets: {
          where: { type: "ORIGINAL", status: "READY" },
          orderBy: { sortOrder: "asc" },
          take: 1,
        },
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
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

function extractDomain(url: string) {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return url;
  }
}

export default async function HomePage() {
  const products = await getRecentProducts();

  return (
    <>
      <Navbar title="New Product" />

      <div className="px-12 py-16">
        {/* Hero */}
        <div className="max-w-3xl mb-20">
          <p className="section-label mb-4 text-accent uppercase tracking-widest">
            Step 1 of 1
          </p>
          <h1 className="font-heading text-display-md font-700 text-text-primary mb-6 leading-tight">
            Paste a supplier link.<br />
            <span className="text-text-secondary font-400">
              We handle everything else.
            </span>
          </h1>
          <p className="text-body-lg text-text-secondary mb-10 max-w-xl">
            DropLaunch scrapes the product, writes premium marketing copy, generates
            lifestyle images, and builds your ad campaign \u2014 in minutes.
          </p>
          <UrlInput />
        </div>

        {/* Divider */}
        {products.length > 0 && (
          <div className="flex items-center gap-6 mb-10">
            <p className="section-label whitespace-nowrap">Recent Products</p>
            <div className="flex-1 divider" />
          </div>
        )}

        {/* Products Table */}
        {products.length > 0 && (
          <div className="w-full">
            {/* Table header */}
            <div className="grid grid-cols-[2fr_1.5fr_1fr_1fr] gap-4 pb-3 border-b border-border">
              <p className="section-label">Product</p>
              <p className="section-label">Source</p>
              <p className="section-label">Status</p>
              <p className="section-label">Added</p>
            </div>

            {/* Table rows */}
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.id}`}
                className="grid grid-cols-[2fr_1.5fr_1fr_1fr] gap-4 py-4 border-b border-border hover:bg-surface transition-colors group items-center"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {product.assets[0]?.url && (
                    <img
                      src={product.assets[0].url}
                      alt=""
                      className="w-9 h-9 object-cover border border-border shrink-0"
                    />
                  )}
                  <p className="text-body-md text-text-primary font-medium truncate group-hover:text-accent transition-colors">
                    {product.generatedTitle || product.rawTitle || "Processing\u2026"}
                  </p>
                </div>
                <p className="text-body-sm text-text-secondary truncate">
                  {extractDomain(product.sourceUrl)}
                </p>
                <StatusPill status={product.status} />
                <p className="text-body-sm text-text-secondary">
                  {formatDate(product.createdAt)}
                </p>
              </Link>
            ))}

            <div className="pt-4">
              <Link
                href="/products"
                className="text-body-sm text-text-secondary hover:text-accent transition-colors"
              >
                View all products \u2192
              </Link>
            </div>
          </div>
        )}

        {/* Empty state */}
        {products.length === 0 && (
          <div className="mt-20 text-center">
            <p className="text-body-md text-text-secondary">
              No products yet. Paste your first supplier link above.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
