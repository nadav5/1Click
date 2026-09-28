"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const SUPPORTED_DOMAINS = [
  "aliexpress.com",
  "cjdropshipping.com",
  "alibaba.com",
  "dhgate.com",
];

function validateUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const isSupported = SUPPORTED_DOMAINS.some((d) =>
      parsed.hostname.includes(d)
    );
    if (!isSupported) {
      return `Supported sources: ${SUPPORTED_DOMAINS.join(", ")}`;
    }
    return null;
  } catch {
    return "Please enter a valid product URL";
  }
}

export function UrlInput() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = url.trim();
    const validationError = validateUrl(trimmed);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setLoading(true);
    setStatus("Analyzing product link\u2026");

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create product");
      }

      const { data } = await res.json();
      setStatus("Scraping product data\u2026");
      router.push(`/products/${data.productId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
      setStatus(null);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex flex-col gap-3">
        <div className="flex gap-0">
          <input
            type="url"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setError(null);
            }}
            placeholder="Paste AliExpress, CJ Dropshipping, or Alibaba product URL\u2026"
            disabled={loading}
            className={[
              "flex-1 bg-surface text-text-primary font-body text-body-lg",
              "border border-border border-r-0 px-5 py-4",
              "placeholder:text-text-secondary",
              "focus:outline-none focus:border-accent",
              "transition-colors duration-150 rounded-l-sm",
              error ? "border-error" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          />
          <Button
            type="submit"
            loading={loading}
            size="lg"
            className="rounded-l-none rounded-r-sm shrink-0 px-8"
          >
            {loading ? status || "Processing\u2026" : "Launch \u2192"}
          </Button>
        </div>
        {error && (
          <p className="text-body-sm text-error pl-1">{error}</p>
        )}
        <p className="text-body-sm text-text-secondary pl-1">
          Supported: {SUPPORTED_DOMAINS.join(" \u00b7 ")}
        </p>
      </div>
    </form>
  );
}
