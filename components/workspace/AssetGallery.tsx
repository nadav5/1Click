"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { SkeletonImage } from "@/components/ui/Skeleton";

type AssetType = "ORIGINAL" | "CLEANED" | "LIFESTYLE" | "VIDEO";
type AssetStatus = "PENDING" | "PROCESSING" | "READY" | "ERROR";

interface Asset {
  id: string;
  type: AssetType;
  status: AssetStatus;
  url: string | null;
  thumbnailUrl: string | null;
  prompt: string | null;
  sortOrder: number;
}

interface AssetGalleryProps {
  productId: string;
  initialAssets: Asset[];
}

const SECTION_LABELS: Record<AssetType, string> = {
  ORIGINAL:  "Original Images",
  CLEANED:   "Cleaned \u2014 Background Removed",
  LIFESTYLE: "Lifestyle Shots",
  VIDEO:     "Campaign Video",
};

const SECTION_ORDER: AssetType[] = ["ORIGINAL", "CLEANED", "LIFESTYLE", "VIDEO"];

function AssetSlot({
  asset,
  productId,
  onRegenerate,
}: {
  asset: Asset;
  productId: string;
  onRegenerate: (assetId: string) => void;
}) {
  const [regenerating, setRegenerating] = useState(false);

  async function handleRegenerate() {
    setRegenerating(true);
    try {
      await fetch(`/api/products/${productId}/assets/regenerate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assetId: asset.id }),
      });
      onRegenerate(asset.id);
    } finally {
      setRegenerating(false);
    }
  }

  const isProcessing = asset.status === "PENDING" || asset.status === "PROCESSING";
  const isVideo = asset.type === "VIDEO";

  return (
    <div className="flex flex-col gap-2">
      <div className="relative overflow-hidden bg-surface border border-border aspect-square">
        {isProcessing ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background">
            <div className="w-5 h-5 border border-accent border-t-transparent rounded-full animate-spin" />
            <p className="text-label text-text-secondary uppercase tracking-wider">
              {asset.status === "PENDING" ? "Queued" : "Generating\u2026"}
            </p>
          </div>
        ) : asset.status === "ERROR" ? (
          <div className="absolute inset-0 flex items-center justify-center bg-background">
            <p className="text-body-sm text-error">Generation failed</p>
          </div>
        ) : isVideo && asset.url ? (
          <video
            src={asset.url}
            className="w-full h-full object-cover"
            controls
            muted
            loop
          />
        ) : asset.url ? (
          <Image
            src={asset.url}
            alt={asset.prompt || "Product image"}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        ) : (
          <SkeletonImage />
        )}
      </div>

      {/* Prompt label */}
      {asset.prompt && (
        <p className="text-label text-text-secondary truncate" title={asset.prompt}>
          {asset.prompt}
        </p>
      )}

      {/* Regenerate button for non-original assets */}
      {asset.type !== "ORIGINAL" && asset.status === "READY" && (
        <button
          onClick={handleRegenerate}
          disabled={regenerating}
          className="text-label text-text-secondary hover:text-accent transition-colors text-left disabled:opacity-40"
        >
          {regenerating ? "Queuing\u2026" : "\u21ba Regenerate"}
        </button>
      )}
    </div>
  );
}

export function AssetGallery({ productId, initialAssets }: AssetGalleryProps) {
  const [assets, setAssets] = useState<Asset[]>(initialAssets);

  // Poll for asset updates while any are still processing
  const hasProcessing = assets.some(
    (a) => a.status === "PENDING" || a.status === "PROCESSING"
  );

  const refreshAssets = useCallback(async () => {
    try {
      const res = await fetch(`/api/products/${productId}`);
      if (!res.ok) return;
      const { data } = await res.json();
      if (data?.assets) {
        setAssets(data.assets);
      }
    } catch {
      // Network error during poll \u2014 ignore
    }
  }, [productId]);

  useEffect(() => {
    if (!hasProcessing) return;
    const interval = setInterval(refreshAssets, 4000);
    return () => clearInterval(interval);
  }, [hasProcessing, refreshAssets]);

  function handleRegenerate(assetId: string) {
    setAssets((prev) =>
      prev.map((a) =>
        a.id === assetId ? { ...a, status: "PENDING", url: null } : a
      )
    );
  }

  // Group assets by type
  const grouped: Record<AssetType, Asset[]> = {
    ORIGINAL: [],
    CLEANED: [],
    LIFESTYLE: [],
    VIDEO: [],
  };

  assets.forEach((a) => {
    if (grouped[a.type]) grouped[a.type].push(a);
  });

  return (
    <div className="flex flex-col gap-10">
      {SECTION_ORDER.map((type) => {
        const group = grouped[type];
        if (group.length === 0) return null;

        return (
          <div key={type} className="flex flex-col gap-4">
            {/* Section header */}
            <div className="flex items-center gap-4">
              <p className="section-label whitespace-nowrap">{SECTION_LABELS[type]}</p>
              <div className="flex-1 divider" />
            </div>

            {/* Grid */}
            <div
              className={[
                "grid gap-3",
                type === "VIDEO" ? "grid-cols-1" : "grid-cols-2",
              ].join(" ")}
            >
              {group.map((asset) => (
                <AssetSlot
                  key={asset.id}
                  asset={asset}
                  productId={productId}
                  onRegenerate={handleRegenerate}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
