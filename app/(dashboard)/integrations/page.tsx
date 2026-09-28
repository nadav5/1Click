"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface IntegrationRowProps {
  name: string;
  description: string;
  status: "connected" | "disconnected";
  children?: React.ReactNode;
}

function IntegrationRow({ name, description, status, children }: IntegrationRowProps) {
  return (
    <div className="py-10 border-b border-border">
      <div className="flex items-start justify-between gap-8">
        <div className="flex-1 max-w-lg">
          <div className="flex items-center gap-3 mb-2">
            <h2 className="font-heading text-heading-md font-semibold">{name}</h2>
            <span
              className={[
                "inline-flex items-center gap-1.5 text-body-sm",
                status === "connected" ? "text-success" : "text-text-secondary",
              ].join(" ")}
            >
              <span
                className={[
                  "status-dot",
                  status === "connected" ? "bg-success" : "bg-border-strong",
                ].join(" ")}
              />
              {status === "connected" ? "Connected" : "Not connected"}
            </span>
          </div>
          <p className="text-body-md text-text-secondary">{description}</p>
        </div>
        <div className="w-72 shrink-0">{children}</div>
      </div>
    </div>
  );
}

export default function IntegrationsPage() {
  const [shop, setShop] = useState("");
  const [connectingShopify, setConnectingShopify] = useState(false);
  const [shopifyError, setShopifyError] = useState<string | null>(null);

  async function handleConnectShopify() {
    if (!shop.trim()) return;
    setConnectingShopify(true);
    setShopifyError(null);
    try {
      const res = await fetch("/api/integrations/shopify/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shop: shop.trim() }),
      });
      const { data, error } = await res.json();
      if (error) throw new Error(error);
      if (data?.authUrl) window.location.href = data.authUrl;
    } catch (err) {
      setShopifyError(err instanceof Error ? err.message : "Connection failed");
    } finally {
      setConnectingShopify(false);
    }
  }

  function handleConnectMeta() {
    window.location.href = "/api/integrations/meta/connect";
  }

  // Check URL params for success/error messages
  const params = typeof window !== "undefined"
    ? new URLSearchParams(window.location.search)
    : null;
  const successMsg = params?.get("success");
  const errorMsg = params?.get("error");

  return (
    <>
      <Navbar title="Integrations" />
      <div className="px-12 py-10 max-w-5xl">
        {/* Notifications */}
        {successMsg && (
          <div className="mb-6 px-4 py-3 border border-success text-success text-body-sm rounded-sm">
            {successMsg === "shopify"
              ? "Shopify store connected successfully."
              : successMsg === "meta"
              ? "Meta Ads account connected successfully."
              : "Connected successfully."}
          </div>
        )}
        {errorMsg && (
          <div className="mb-6 px-4 py-3 border border-error text-error text-body-sm rounded-sm">
            Connection failed. Please try again.
          </div>
        )}

        {/* Intro */}
        <div className="mb-12">
          <p className="section-label mb-3">Integrations</p>
          <h1 className="font-heading text-display-md font-700 text-text-primary mb-4">
            Connect your tools.
          </h1>
          <p className="text-body-lg text-text-secondary max-w-xl">
            Link your Shopify store and Meta Ads account to enable one-click publishing
            and campaign launches directly from your product workspace.
          </p>
        </div>

        {/* Shopify */}
        <IntegrationRow
          name="Shopify"
          description="Connect your store to publish products directly from DropLaunch. Includes title, formatted description, upgraded images, and pricing."
          status="disconnected"
        >
          <div className="flex flex-col gap-3">
            <Input
              placeholder="your-store.myshopify.com"
              value={shop}
              onChange={(e) => setShop(e.target.value)}
            />
            {shopifyError && (
              <p className="text-body-sm text-error">{shopifyError}</p>
            )}
            <Button
              onClick={handleConnectShopify}
              loading={connectingShopify}
              disabled={!shop.trim()}
              className="w-full"
            >
              Connect Shopify Store
            </Button>
            <p className="text-label text-text-secondary">
              You will be redirected to Shopify to authorize access.
            </p>
          </div>
        </IntegrationRow>

        {/* Meta Ads */}
        <IntegrationRow
          name="Meta Ads"
          description="Connect your Meta Business account to construct and launch ad campaigns using your generated creative directly from within DropLaunch."
          status="disconnected"
        >
          <div className="flex flex-col gap-3">
            <Button onClick={handleConnectMeta} className="w-full">
              Connect Meta Ads
            </Button>
            <p className="text-label text-text-secondary">
              Requires: ads_management, ads_read permissions.
            </p>
          </div>
        </IntegrationRow>
      </div>
    </>
  );
}
