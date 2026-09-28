import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { StatusPill } from "@/components/ui/StatusPill";
import Link from "next/link";

async function getCampaigns() {
  try {
    return await db.campaign.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        product: {
          select: { id: true, generatedTitle: true, rawTitle: true },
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
    year: "numeric",
  }).format(new Date(date));
}

export default async function CampaignsPage() {
  const campaigns = await getCampaigns();

  return (
    <>
      <Navbar title="Campaigns" />
      <div className="px-12 py-10">
        {campaigns.length === 0 ? (
          <div className="py-24 text-center">
            <p className="font-heading text-heading-md text-text-secondary mb-4">
              No campaigns yet
            </p>
            <p className="text-body-md text-text-secondary mb-8">
              Launch your first campaign from any product workspace.
            </p>
            <Link href="/products" className="text-body-md text-accent hover:underline">
              View products &rarr;
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <p className="text-body-sm text-text-secondary">
                {campaigns.length} campaign{campaigns.length !== 1 ? "s" : ""}
              </p>
            </div>

            {/* Table Header */}
            <div className="grid grid-cols-[2fr_2fr_1fr_1fr_1fr] gap-4 pb-3 border-b border-border">
              <p className="section-label">Campaign</p>
              <p className="section-label">Product</p>
              <p className="section-label">Status</p>
              <p className="section-label">Budget / Day</p>
              <p className="section-label">Created</p>
            </div>

            {campaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="grid grid-cols-[2fr_2fr_1fr_1fr_1fr] gap-4 py-4 border-b border-border items-center"
              >
                <p className="text-body-md font-medium text-text-primary truncate">
                  {campaign.name}
                </p>
                <Link
                  href={`/products/${campaign.product.id}`}
                  className="text-body-sm text-text-secondary hover:text-accent transition-colors truncate"
                >
                  {campaign.product.generatedTitle || campaign.product.rawTitle || "Product"}
                </Link>
                <StatusPill status={campaign.status} />
                <p className="text-body-sm text-text-secondary">
                  ${campaign.budget.toFixed(2)}
                </p>
                <p className="text-body-sm text-text-secondary">
                  {formatDate(campaign.createdAt)}
                </p>
              </div>
            ))}
          </>
        )}
      </div>
    </>
  );
}
