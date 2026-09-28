interface SkeletonProps {
  className?: string;
  lines?: number;
}

export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      className={["skeleton rounded-sm", className].filter(Boolean).join(" ")}
      aria-hidden="true"
    />
  );
}

export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={[
            "h-4",
            i === lines - 1 ? "w-2/3" : "w-full",
          ].join(" ")}
        />
      ))}
    </div>
  );
}

export function SkeletonImage({ className = "" }: { className?: string }) {
  return (
    <Skeleton
      className={["w-full aspect-square", className].join(" ")}
    />
  );
}
