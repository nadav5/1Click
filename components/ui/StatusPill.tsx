type Status =
  | "SCRAPING"
  | "COPY_PROCESSING"
  | "MEDIA_PROCESSING"
  | "READY"
  | "PUBLISHING"
  | "PUBLISHED"
  | "ERROR"
  | "DRAFT"
  | "LAUNCHING"
  | "LIVE"
  | "PAUSED"
  | "FAILED"
  | "PENDING"
  | "PROCESSING"
  | string;

const statusConfig: Record<
  string,
  { label: string; color: string }
> = {
  SCRAPING:          { label: "Scraping",          color: "bg-warning" },
  COPY_PROCESSING:   { label: "Writing Copy",       color: "bg-warning" },
  MEDIA_PROCESSING:  { label: "Generating Media",   color: "bg-warning" },
  READY:             { label: "Ready",              color: "bg-success" },
  PUBLISHING:        { label: "Publishing",         color: "bg-warning" },
  PUBLISHED:         { label: "Published",          color: "bg-success" },
  ERROR:             { label: "Error",              color: "bg-error" },
  DRAFT:             { label: "Draft",              color: "bg-text-secondary" },
  LAUNCHING:         { label: "Launching",          color: "bg-warning" },
  LIVE:              { label: "Live",               color: "bg-success" },
  PAUSED:            { label: "Paused",             color: "bg-text-secondary" },
  FAILED:            { label: "Failed",             color: "bg-error" },
  PENDING:           { label: "Pending",            color: "bg-border-strong" },
  PROCESSING:        { label: "Processing",         color: "bg-warning" },
};

interface StatusPillProps {
  status: Status;
  className?: string;
}

export function StatusPill({ status, className = "" }: StatusPillProps) {
  const config = statusConfig[status] || { label: status, color: "bg-border-strong" };

  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 font-body text-body-sm text-text-primary",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span className={["status-dot", config.color].join(" ")} />
      {config.label}
    </span>
  );
}
