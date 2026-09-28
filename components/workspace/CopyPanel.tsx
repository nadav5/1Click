"use client";

import React, { useEffect, useRef, useState } from "react";
import { Skeleton, SkeletonText } from "@/components/ui/Skeleton";
import { Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface ParsedCopy {
  headline: string;
  description: string;
  bullets: string[];
}

interface CopyPanelProps {
  productId: string;
  initialHeadline?: string | null;
  initialDescription?: string | null;
  initialBullets?: string[];
  onSave?: (copy: ParsedCopy) => void;
}

function parseCopyFromTokens(raw: string): Partial<ParsedCopy> {
  try {
    const parsed = JSON.parse(raw);
    return {
      headline: parsed.headline || "",
      description: parsed.description || "",
      bullets: parsed.bullets || [],
    };
  } catch {
    return {};
  }
}

export function CopyPanel({
  productId,
  initialHeadline,
  initialDescription,
  initialBullets,
  onSave,
}: CopyPanelProps) {
  const [streaming, setStreaming] = useState(false);
  const [rawBuffer, setRawBuffer] = useState("");
  const [copy, setCopy] = useState<Partial<ParsedCopy>>({
    headline: initialHeadline || undefined,
    description: initialDescription || undefined,
    bullets: initialBullets || [],
  });
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [started, setStarted] = useState(!!(initialHeadline));
  const esRef = useRef<EventSource | null>(null);

  useEffect(() => {
    // If we already have generated copy, don't re-stream
    if (initialHeadline && initialDescription) {
      setStarted(true);
      return;
    }

    // Start streaming
    setStreaming(true);
    setStarted(true);

    const es = new EventSource(`/api/products/${productId}/stream-copy`);
    esRef.current = es;

    let buffer = "";

    es.onmessage = (event) => {
      if (event.data === "[DONE]") {
        es.close();
        setStreaming(false);
        const parsed = parseCopyFromTokens(buffer);
        if (parsed.headline) setCopy(parsed);
        return;
      }

      try {
        const msg = JSON.parse(event.data);
        if (msg.type === "token") {
          buffer += msg.content;
          setRawBuffer(buffer);
          const parsed = parseCopyFromTokens(buffer);
          if (parsed.headline || parsed.description) {
            setCopy(parsed);
          }
        } else if (msg.type === "cached") {
          const parsed = parseCopyFromTokens(msg.content);
          setCopy(parsed);
          es.close();
          setStreaming(false);
        } else if (msg.type === "error") {
          console.error("Stream error:", msg.content);
          es.close();
          setStreaming(false);
        }
      } catch {
        // Partial JSON while streaming \u2014 ignore
      }
    };

    es.onerror = () => {
      es.close();
      setStreaming(false);
    };

    return () => {
      es.close();
    };
  }, [productId, initialHeadline, initialDescription]);

  async function handleSave() {
    if (!copy.headline) return;
    setSaving(true);
    try {
      await fetch(`/api/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          generatedTitle: copy.headline,
          generatedDescription: copy.description,
          bulletPoints: copy.bullets,
        }),
      });
      onSave?.(copy as ParsedCopy);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  if (!started) {
    return (
      <div className="flex flex-col gap-6">
        <SkeletonText lines={1} />
        <SkeletonText lines={4} />
        <SkeletonText lines={5} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      {/* Headline */}
      <div className="flex flex-col gap-2">
        <p className="section-label">Headline</p>
        {editing ? (
          <Textarea
            value={copy.headline || ""}
            onChange={(e) =>
              setCopy((prev) => ({ ...prev, headline: e.target.value }))
            }
            rows={2}
            className="text-heading-md font-heading font-semibold"
          />
        ) : (
          <h2
            className={[
              "font-heading text-heading-md font-semibold text-text-primary leading-tight cursor-text",
              streaming && !copy.headline ? "stream-cursor" : "",
            ].join(" ")}
            onClick={() => !streaming && setEditing(true)}
          >
            {copy.headline || (
              streaming ? (
                <span className="text-text-secondary stream-cursor">
                  Writing headline
                </span>
              ) : (
                <Skeleton className="h-8 w-3/4" />
              )
            )}
          </h2>
        )}
      </div>

      {/* Description */}
      <div className="flex flex-col gap-2">
        <p className="section-label">Description</p>
        {editing ? (
          <Textarea
            value={copy.description || ""}
            onChange={(e) =>
              setCopy((prev) => ({ ...prev, description: e.target.value }))
            }
            rows={6}
          />
        ) : (
          <div
            className="cursor-text"
            onClick={() => !streaming && setEditing(true)}
          >
            {copy.description ? (
              copy.description.split("\n").map((para, i) => (
                <p
                  key={i}
                  className={[
                    "text-body-md text-text-primary leading-relaxed",
                    i > 0 ? "mt-3" : "",
                    streaming ? "stream-cursor" : "",
                  ].join(" ")}
                >
                  {para}
                </p>
              ))
            ) : streaming ? (
              <p className="text-text-secondary text-body-md stream-cursor">
                Writing description
              </p>
            ) : (
              <SkeletonText lines={4} />
            )}
          </div>
        )}
      </div>

      {/* Bullet Points */}
      <div className="flex flex-col gap-2">
        <p className="section-label">Key Benefits</p>
        {copy.bullets && copy.bullets.length > 0 ? (
          editing ? (
            <Textarea
              value={copy.bullets.join("\n")}
              onChange={(e) =>
                setCopy((prev) => ({
                  ...prev,
                  bullets: e.target.value.split("\n"),
                }))
              }
              rows={6}
            />
          ) : (
            <ul
              className="flex flex-col gap-2 cursor-text"
              onClick={() => !streaming && setEditing(true)}
            >
              {copy.bullets.map((bullet, i) => (
                <li key={i} className="flex gap-3 text-body-md text-text-primary">
                  <span className="text-accent font-medium shrink-0 mt-0.5">\u2192</span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          )
        ) : streaming ? (
          <p className="text-text-secondary text-body-sm stream-cursor">
            Writing bullet points
          </p>
        ) : (
          <SkeletonText lines={5} />
        )}
      </div>

      {/* Edit / Save Controls */}
      {!streaming && copy.headline && (
        <div className="flex items-center gap-3 pt-2 border-t border-border">
          {editing ? (
            <>
              <Button onClick={handleSave} loading={saving} size="sm">
                Save Changes
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditing(false)}
              >
                Cancel
              </Button>
            </>
          ) : (
            <button
              onClick={() => setEditing(true)}
              className="text-body-sm text-text-secondary hover:text-accent transition-colors"
            >
              Edit copy \u2192
            </button>
          )}
        </div>
      )}
    </div>
  );
}
