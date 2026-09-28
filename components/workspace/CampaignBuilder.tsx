"use client";

import React, { useState } from "react";
import { Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { StatusPill } from "@/components/ui/StatusPill";

interface CampaignBuilderProps {
  productId: string;
  productTitle?: string | null;
  shopifyUrl?: string | null;
  hasMetaConnection: boolean;
  onCampaignLaunched?: (campaignId: string) => void;
}

type AdFormat = "SINGLE_IMAGE" | "CAROUSEL" | "VIDEO";

export function CampaignBuilder({
  productId,
  productTitle,
  shopifyUrl,
  hasMetaConnection,
  onCampaignLaunched,
}: CampaignBuilderProps) {
  const [loading, setLoading] = useState(false);
  const [launched, setLaunched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(
    productTitle ? `${productTitle.substring(0, 40)} Campaign` : "New Campaign"
  );
  const [budget, setBudget] = useState("10");
  const [duration, setDuration] = useState("7");
  const [websiteUrl, setWebsiteUrl] = useState(shopifyUrl || "");
  const [pageId, setPageId] = useState("");
  const [interests, setInterests] = useState("");
  const [adFormat, setAdFormat] = useState<AdFormat>("SINGLE_IMAGE");

  async function handleLaunch() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/products/${productId}/launch-campaign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          budget: parseFloat(budget) || 10,
          duration: parseInt(duration) || 7,
          audience: {
            interests: interests
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
            countries: ["US"],
          },
          adFormat,
          websiteUrl,
          pageId: pageId || "mock_page",
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Launch failed");
      }

      const { data } = await res.json();
      setLaunched(true);
      onCampaignLaunched?.(data.campaignId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Launch failed");
    } finally {
      setLoading(false);
    }
  }

  if (!hasMetaConnection) {
    return (
      <div className="flex flex-col gap-3 py-4">
        <p className="text-body-sm text-text-secondary">
          Connect your Meta Ads account to launch campaigns directly from this dashboard.
        </p>
        <a
          href="/integrations"
          className="text-body-sm text-accent hover:underline"
        >
          Connect Meta Ads \u2192
        </a>
      </div>
    );
  }

  if (launched) {
    return (
      <div className="flex flex-col gap-3 py-4">
        <StatusPill status="LIVE" />
        <p className="text-body-sm text-text-primary font-medium">
          Campaign launched successfully.
        </p>
        <p className="text-body-sm text-text-secondary">
          Your campaign is now live in your Meta Ads account.
        </p>
        <a
          href="/campaigns"
          className="text-body-sm text-accent hover:underline"
        >
          View all campaigns \u2192
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <Input
        label="Campaign Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Watch \u2014 Cold Traffic US"
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Daily Budget (USD)"
          type="number"
          min="1"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
        />
        <Input
          label="Duration (days)"
          type="number"
          min="1"
          max="90"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
        />
      </div>

      <Input
        label="Website URL"
        type="url"
        value={websiteUrl}
        onChange={(e) => setWebsiteUrl(e.target.value)}
        placeholder="https://yourstore.com/products/..."
      />

      <Input
        label="Meta Page ID"
        value={pageId}
        onChange={(e) => setPageId(e.target.value)}
        placeholder="Your Facebook Page ID"
      />

      <Input
        label="Interests (comma-separated)"
        value={interests}
        onChange={(e) => setInterests(e.target.value)}
        placeholder="fashion, minimalism, luxury goods"
      />

      <div className="flex flex-col gap-1.5">
        <p className="section-label">Ad Format</p>
        <div className="flex gap-2">
          {(["SINGLE_IMAGE", "CAROUSEL", "VIDEO"] as AdFormat[]).map((fmt) => (
            <button
              key={fmt}
              onClick={() => setAdFormat(fmt)}
              className={[
                "px-3 py-1.5 text-body-sm border transition-colors rounded-sm",
                adFormat === fmt
                  ? "border-accent text-accent bg-accent/5"
                  : "border-border text-text-secondary hover:border-border-strong",
              ].join(" ")}
            >
              {fmt === "SINGLE_IMAGE"
                ? "Image"
                : fmt.charAt(0) + fmt.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="text-body-sm text-error">{error}</p>
      )}

      <Button
        onClick={handleLaunch}
        loading={loading}
        className="w-full"
      >
        {loading ? "Launching Campaign\u2026" : "Launch Campaign"}
      </Button>

      <p className="text-label text-text-secondary text-center">
        Campaign will be created in your connected Meta Ads account
      </p>
    </div>
  );
}
