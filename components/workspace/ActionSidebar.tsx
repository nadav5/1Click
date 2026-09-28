"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { StatusPill } from "@/components/ui/StatusPill";
import { CampaignBuilder } from "@/components/workspace/CampaignBuilder";

interface ActionSidebarProps {
  productId: string;
  productStatus: string;
  generatedTitle?: string | null;
  shopifyUrl?: string | null;
  shopifyProductId?: string | null;
  hasShopifyConnection: boolean;
  hasMetaConnection: boolean;
  onPublished?: () => void;
  onCampaignLaunched?: (campaignId: string) => void;
}

type Panel = "shopify" | "meta" | null;

export function ActionSidebar({
  productId,
  productStatus,
  generatedTitle,
  shopifyUrl,
  shopifyProductId,
  hasShopifyConnection,
  hasMetaConnection,
  onPublished,
  onCampaignLaunched,
}: ActionSidebarProps) {
  const [openPanel, setOpenPanel] = useState<Panel>(null);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [shopInput, setShopInput] = useState("");
  const [connectingShopify, setConnectingShopify] = useState(false);

  function togglePanel(panel: Panel) {
    setOpenPanel((prev) => (prev === panel ? null : panel));
  }

  async function handlePublish() {
    setPublishing(true);
    setPublishError(null);
    try {
      const res = await fetch(`/api/products/${productId}/publish-shopify`, {
        method: "POST",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Publish failed");
      }
      onPublished?.();
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : "Publish failed");
    } finally {
      setPublishing(false);
    }
  }

  async function handleConnectShopify() {
    if (!shopInput) return;
    setConnectingShopify(true);
    try {
      const res = await fetch("/api/integrations/shopify/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shop: shopInput }),
      });
      const { data } = await res.json();
      if (data?.authUrl) {
        window.location.href = data.authUrl;
      }
    } finally {
      setConnectingShopify(false);
    }
  }

  const isPublished = productStatus === "PUBLISHED" || !!shopifyProductId;
  const isReady = productStatus === "READY" || isPublished;

  return (
    <aside className="flex flex-col gap-0">
      {/* Status */}
      <div className="py-5 border-b border-border">
        <p className="section-label mb-2">Product Status</p>
        <StatusPill status={productStatus} />
      </div>

      {/* ---- SHOPIFY SECTION ---- */}
      <div className="border-b border-border">
        <button
          className="w-full flex items-center justify-between py-5 text-left"
          onClick={() => togglePanel("shopify")}
        >
          <span className="font-heading text-heading-sm font-semibold">
            Shopify
          </span>
          <span className="text-text-secondary text-body-sm">
            {openPanel === "shopify" ? "\u2212" : "+"}
          </span>
        </button>

        {openPanel === "shopify" && (
          <div className="pb-5 flex flex-col gap-4 animate-slide-up">
            {isPublished ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="status-dot bg-success" />
                  <span className="text-body-sm text-text-primary">Published</span>
                </div>
                {shopifyUrl && (
                  <a
                    href={shopifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-body-sm text-accent hover:underline break-all"
                  >
                    View on Shopify \u2192
                  </a>
                )}
              </>
            ) : hasShopifyConnection ? (
              <>
                <p className="text-body-sm text-text-secondary">
                  Publish the complete product to your Shopify store \u2014 title, description, images, and pricing.
                </p>
                {publishError && (
                  <p className="text-body-sm text-error">{publishError}</p>
                )}
                <Button
                  onClick={handlePublish}
                  loading={publishing}
                  disabled={!isReady}
                  className="w-full"
                >
                  {publishing ? "Publishing\u2026" : "Publish to Shopify"}
                </Button>
                {!isReady && (
                  <p className="text-label text-text-secondary">
                    Product must be ready before publishing
                  </p>
                )}
              </>
            ) : (
              <>
                <p className="text-body-sm text-text-secondary">
                  Connect your Shopify store to enable one-click publishing.
                </p>
                <Input
                  placeholder="your-store.myshopify.com"
                  value={shopInput}
                  onChange={(e) => setShopInput(e.target.value)}
                />
                <Button
                  onClick={handleConnectShopify}
                  loading={connectingShopify}
                  disabled={!shopInput}
                  className="w-full"
                >
                  Connect Store
                </Button>
              </>
            )}
          </div>
        )}
      </div>

      {/* ---- META ADS SECTION ---- */}
      <div className="border-b border-border">
        <button
          className="w-full flex items-center justify-between py-5 text-left"
          onClick={() => togglePanel("meta")}
        >
          <span className="font-heading text-heading-sm font-semibold">
            Meta Ads
          </span>
          <span className="text-text-secondary text-body-sm">
            {openPanel === "meta" ? "\u2212" : "+"}
          </span>
        </button>

        {openPanel === "meta" && (
          <div className="pb-5 animate-slide-up">
            <CampaignBuilder
              productId={productId}
              productTitle={generatedTitle}
              shopifyUrl={shopifyUrl}
              hasMetaConnection={hasMetaConnection}
              onCampaignLaunched={onCampaignLaunched}
            />
          </div>
        )}
      </div>

      {/* Quick links */}
      <div className="py-5 flex flex-col gap-2">
        <a
          href="/integrations"
          className="text-body-sm text-text-secondary hover:text-accent transition-colors"
        >
          Manage integrations \u2192
        </a>
        <a
          href="/campaigns"
          className="text-body-sm text-text-secondary hover:text-accent transition-colors"
        >
          View all campaigns \u2192
        </a>
      </div>
    </aside>
  );
}
